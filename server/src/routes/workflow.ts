import { Router, Request, Response } from 'express';
import { query, queryOne } from '../db/client.js';
import { authenticateToken, requireActionAccess } from '../middleware/auth.js';
import type {
  ChangeRequest,
  ChangeRequestHistory,
  ConfigOwner,
  ConfigVersion,
  CreateChangeRequestDTO,
  ReviewChangeRequestDTO,
  ConfigOwnerDTO,
  ApiResponse,
  PaginatedResponse
} from '../types/index.js';

const router = Router();

// =====================================================
// CHANGE REQUESTS
// =====================================================

/**
 * GET /api/workflow/change-requests
 * List change requests with filtering
 */
router.get('/change-requests', authenticateToken, async (req: Request, res: Response) => {
  try {
    const {
      page = '1',
      pageSize = '20',
      status,
      section,
      myRequests,
      pendingForMe
    } = req.query;

    const pageNum = parseInt(page as string);
    const size = Math.min(parseInt(pageSize as string), 100);
    const offset = (pageNum - 1) * size;

    const conditions: string[] = ['1=1'];
    const params: any[] = [];
    let paramIndex = 1;

    if (status) {
      conditions.push(`cr.status = $${paramIndex++}`);
      params.push(status);
    }

    if (section) {
      conditions.push(`cr.config_section = $${paramIndex++}`);
      params.push(section);
    }

    if (myRequests === 'true' && req.user?.userId) {
      conditions.push(`cr.requested_by = $${paramIndex++}`);
      params.push(req.user.userId);
    }

    // For owners: show pending requests for sections they own
    if (pendingForMe === 'true' && req.user?.userId) {
      conditions.push(`cr.status = 'pending'`);
      conditions.push(`cr.config_section IN (
        SELECT config_section FROM config.config_owners WHERE owner_user_id = $${paramIndex++}
      )`);
      params.push(req.user.userId);
    }

    const whereClause = conditions.join(' AND ');

    // Get total count
    const countResult = await queryOne<{ count: string }>(`
      SELECT COUNT(*) as count
      FROM config.change_requests cr
      WHERE ${whereClause}
    `, params);

    const total = parseInt(countResult?.count || '0');

    // Get change requests
    const requests = await query<ChangeRequest>(`
      SELECT
        cr.id, cr.config_section, cr.config_key,
        cr.current_value, cr.proposed_value,
        cr.change_summary, cr.justification,
        cr.requested_by, u.full_name as requester_name, u.email as requester_email,
        cr.requested_at, cr.status,
        cr.reviewed_by, rv.full_name as reviewer_name,
        cr.reviewed_at, cr.review_notes,
        cr.applied_at, cr.expires_at, cr.priority,
        cr.created_at, cr.updated_at
      FROM config.change_requests cr
      LEFT JOIN core.users u ON u.id = cr.requested_by
      LEFT JOIN core.users rv ON rv.id = cr.reviewed_by
      WHERE ${whereClause}
      ORDER BY
        CASE cr.priority
          WHEN 'urgent' THEN 1
          WHEN 'high' THEN 2
          WHEN 'normal' THEN 3
          WHEN 'low' THEN 4
        END,
        cr.created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex}
    `, [...params, size, offset]);

    res.json({
      success: true,
      data: {
        data: requests,
        total,
        page: pageNum,
        pageSize: size,
        totalPages: Math.ceil(total / size)
      }
    } as ApiResponse<PaginatedResponse<ChangeRequest>>);
  } catch (error) {
    console.error('Get change requests error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

/**
 * GET /api/workflow/change-requests/:id
 * Get a single change request with history
 */
router.get('/change-requests/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const request = await queryOne<ChangeRequest>(`
      SELECT
        cr.id, cr.config_section, cr.config_key,
        cr.current_value, cr.proposed_value,
        cr.change_summary, cr.justification,
        cr.requested_by, u.full_name as requester_name, u.email as requester_email,
        cr.requested_at, cr.status,
        cr.reviewed_by, rv.full_name as reviewer_name,
        cr.reviewed_at, cr.review_notes,
        cr.applied_at, cr.expires_at, cr.priority,
        cr.created_at, cr.updated_at
      FROM config.change_requests cr
      LEFT JOIN core.users u ON u.id = cr.requested_by
      LEFT JOIN core.users rv ON rv.id = cr.reviewed_by
      WHERE cr.id = $1
    `, [id]);

    if (!request) {
      res.status(404).json({
        success: false,
        error: 'Change request not found'
      } as ApiResponse<null>);
      return;
    }

    // Get history
    const history = await query<ChangeRequestHistory>(`
      SELECT
        h.id, h.change_request_id, h.action,
        h.action_by, u.full_name as actor_name,
        h.old_status, h.new_status, h.notes,
        h.created_at
      FROM config.change_request_history h
      LEFT JOIN core.users u ON u.id = h.action_by
      WHERE h.change_request_id = $1
      ORDER BY h.created_at DESC
    `, [id]);

    res.json({
      success: true,
      data: {
        ...request,
        history
      }
    });
  } catch (error) {
    console.error('Get change request error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

/**
 * POST /api/workflow/change-requests
 * Create a new change request
 */
router.post('/change-requests', authenticateToken, async (req: Request, res: Response) => {
  try {
    const {
      config_section,
      config_key,
      current_value,
      proposed_value,
      change_summary,
      justification,
      priority = 'normal'
    } = req.body as CreateChangeRequestDTO;

    if (!config_section || !proposed_value || !change_summary) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: config_section, proposed_value, change_summary'
      } as ApiResponse<null>);
      return;
    }

    // Create the change request
    const request = await queryOne<ChangeRequest>(`
      INSERT INTO config.change_requests (
        config_section, config_key, current_value, proposed_value,
        change_summary, justification, requested_by, priority
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [
      config_section,
      config_key || null,
      current_value ? JSON.stringify(current_value) : null,
      JSON.stringify(proposed_value),
      change_summary,
      justification || null,
      req.user?.userId,
      priority
    ]);

    if (!request) {
      throw new Error('Failed to create change request');
    }

    // Add to history
    await query(`
      INSERT INTO config.change_request_history (
        change_request_id, action, action_by, new_status, notes
      )
      VALUES ($1, 'created', $2, 'pending', $3)
    `, [request.id, req.user?.userId, `Change request created: ${change_summary}`]);

    // Create alert for config owners
    const owners = await query<ConfigOwner>(`
      SELECT co.*, u.full_name as owner_name, u.email as owner_email
      FROM config.config_owners co
      JOIN core.users u ON u.id = co.owner_user_id
      WHERE co.config_section = $1
    `, [config_section]);

    // Create notifications for owners
    for (const owner of owners) {
      await query(`
        INSERT INTO core.alerts (
          alert_type, severity, title, message, details, status
        )
        VALUES (
          'config_change_request',
          CASE WHEN $1 = 'urgent' THEN 'Critical' WHEN $1 = 'high' THEN 'High' ELSE 'Medium' END,
          $2,
          $3,
          $4,
          'open'
        )
      `, [
        priority,
        `New ${config_section} change request`,
        `${change_summary} - Requested by user`,
        JSON.stringify({
          change_request_id: request.id,
          config_section,
          config_key,
          owner_user_id: owner.owner_user_id
        })
      ]);
    }

    res.status(201).json({
      success: true,
      data: request,
      message: 'Change request submitted successfully'
    });
  } catch (error) {
    console.error('Create change request error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

/**
 * POST /api/workflow/change-requests/:id/approve
 * Approve a change request (owner only)
 */
router.post('/change-requests/:id/approve', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { notes } = req.body as ReviewChangeRequestDTO;

    // Get the request
    const request = await queryOne<ChangeRequest>(`
      SELECT * FROM config.change_requests WHERE id = $1
    `, [id]);

    if (!request) {
      res.status(404).json({
        success: false,
        error: 'Change request not found'
      } as ApiResponse<null>);
      return;
    }

    if (request.status !== 'pending') {
      res.status(400).json({
        success: false,
        error: `Cannot approve a request with status: ${request.status}`
      } as ApiResponse<null>);
      return;
    }

    // Check if user is an owner for this section
    const isOwner = await queryOne<{ is_owner: boolean }>(`
      SELECT EXISTS(
        SELECT 1 FROM config.config_owners
        WHERE config_section = $1 AND owner_user_id = $2
      ) as is_owner
    `, [request.config_section, req.user?.userId]);

    // Allow super users to approve as well
    if (!isOwner?.is_owner && !req.user?.isSuperUser) {
      res.status(403).json({
        success: false,
        error: 'Only config owners can approve requests'
      } as ApiResponse<null>);
      return;
    }

    // Update the request
    const updated = await queryOne<ChangeRequest>(`
      UPDATE config.change_requests
      SET status = 'approved',
          reviewed_by = $1,
          reviewed_at = NOW(),
          review_notes = $2,
          updated_at = NOW()
      WHERE id = $3
      RETURNING *
    `, [req.user?.userId, notes || null, id]);

    // Add to history
    await query(`
      INSERT INTO config.change_request_history (
        change_request_id, action, action_by, old_status, new_status, notes
      )
      VALUES ($1, 'approved', $2, 'pending', 'approved', $3)
    `, [id, req.user?.userId, notes || 'Request approved']);

    // Create a config version entry
    if (request.config_key) {
      // Get next version number
      const versionResult = await queryOne<{ next_version: number }>(`
        SELECT config.get_next_version($1, $2) as next_version
      `, [request.config_section, request.config_key]);

      // Mark previous version as not current
      await query(`
        UPDATE config.config_versions
        SET is_current = false
        WHERE config_section = $1 AND config_key = $2 AND is_current = true
      `, [request.config_section, request.config_key]);

      // Insert new version
      await query(`
        INSERT INTO config.config_versions (
          config_section, config_key, value, version_number,
          change_request_id, created_by, notes, is_current
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, true)
      `, [
        request.config_section,
        request.config_key,
        request.proposed_value,
        versionResult?.next_version || 1,
        id,
        req.user?.userId,
        notes || 'Approved change'
      ]);
    }

    res.json({
      success: true,
      data: updated,
      message: 'Change request approved'
    });
  } catch (error) {
    console.error('Approve change request error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

/**
 * POST /api/workflow/change-requests/:id/reject
 * Reject a change request (owner only)
 */
router.post('/change-requests/:id/reject', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { notes } = req.body as ReviewChangeRequestDTO;

    if (!notes) {
      res.status(400).json({
        success: false,
        error: 'Rejection reason is required'
      } as ApiResponse<null>);
      return;
    }

    // Get the request
    const request = await queryOne<ChangeRequest>(`
      SELECT * FROM config.change_requests WHERE id = $1
    `, [id]);

    if (!request) {
      res.status(404).json({
        success: false,
        error: 'Change request not found'
      } as ApiResponse<null>);
      return;
    }

    if (request.status !== 'pending') {
      res.status(400).json({
        success: false,
        error: `Cannot reject a request with status: ${request.status}`
      } as ApiResponse<null>);
      return;
    }

    // Check if user is an owner for this section
    const isOwner = await queryOne<{ is_owner: boolean }>(`
      SELECT EXISTS(
        SELECT 1 FROM config.config_owners
        WHERE config_section = $1 AND owner_user_id = $2
      ) as is_owner
    `, [request.config_section, req.user?.userId]);

    if (!isOwner?.is_owner && !req.user?.isSuperUser) {
      res.status(403).json({
        success: false,
        error: 'Only config owners can reject requests'
      } as ApiResponse<null>);
      return;
    }

    // Update the request
    const updated = await queryOne<ChangeRequest>(`
      UPDATE config.change_requests
      SET status = 'rejected',
          reviewed_by = $1,
          reviewed_at = NOW(),
          review_notes = $2,
          updated_at = NOW()
      WHERE id = $3
      RETURNING *
    `, [req.user?.userId, notes, id]);

    // Add to history
    await query(`
      INSERT INTO config.change_request_history (
        change_request_id, action, action_by, old_status, new_status, notes
      )
      VALUES ($1, 'rejected', $2, 'pending', 'rejected', $3)
    `, [id, req.user?.userId, notes]);

    res.json({
      success: true,
      data: updated,
      message: 'Change request rejected'
    });
  } catch (error) {
    console.error('Reject change request error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

/**
 * POST /api/workflow/change-requests/:id/cancel
 * Cancel own change request
 */
router.post('/change-requests/:id/cancel', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Get the request
    const request = await queryOne<ChangeRequest>(`
      SELECT * FROM config.change_requests WHERE id = $1
    `, [id]);

    if (!request) {
      res.status(404).json({
        success: false,
        error: 'Change request not found'
      } as ApiResponse<null>);
      return;
    }

    // Only the requester or super user can cancel
    if (request.requested_by !== req.user?.userId && !req.user?.isSuperUser) {
      res.status(403).json({
        success: false,
        error: 'Only the requester can cancel this request'
      } as ApiResponse<null>);
      return;
    }

    if (request.status !== 'pending') {
      res.status(400).json({
        success: false,
        error: `Cannot cancel a request with status: ${request.status}`
      } as ApiResponse<null>);
      return;
    }

    // Update the request
    const updated = await queryOne<ChangeRequest>(`
      UPDATE config.change_requests
      SET status = 'cancelled',
          updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `, [id]);

    // Add to history
    await query(`
      INSERT INTO config.change_request_history (
        change_request_id, action, action_by, old_status, new_status, notes
      )
      VALUES ($1, 'cancelled', $2, 'pending', 'cancelled', 'Request cancelled by requester')
    `, [id, req.user?.userId]);

    res.json({
      success: true,
      data: updated,
      message: 'Change request cancelled'
    });
  } catch (error) {
    console.error('Cancel change request error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

// =====================================================
// CONFIG OWNERS
// =====================================================

/**
 * GET /api/workflow/config-owners
 * List all config owners grouped by section
 */
router.get('/config-owners', authenticateToken, async (req: Request, res: Response) => {
  try {
    const owners = await query<ConfigOwner>(`
      SELECT
        co.id, co.config_section, co.owner_user_id,
        u.full_name as owner_name, u.email as owner_email,
        co.is_primary, co.can_delegate, co.notification_email,
        co.created_at
      FROM config.config_owners co
      JOIN core.users u ON u.id = co.owner_user_id
      ORDER BY co.config_section, co.is_primary DESC, u.full_name
    `);

    // Group by section
    const sections = ['measures', 'state_config', 'notifications', 'users'];
    const grouped: Record<string, ConfigOwner[]> = {};

    for (const section of sections) {
      grouped[section] = owners.filter(o => o.config_section === section);
    }

    res.json({
      success: true,
      data: grouped
    });
  } catch (error) {
    console.error('Get config owners error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

/**
 * POST /api/workflow/config-owners
 * Add a config owner
 */
router.post('/config-owners', authenticateToken, requireActionAccess('config.manage'), async (req: Request, res: Response) => {
  try {
    const {
      config_section,
      owner_user_id,
      is_primary = false,
      can_delegate = false,
      notification_email
    } = req.body as ConfigOwnerDTO;

    if (!config_section || !owner_user_id) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: config_section, owner_user_id'
      } as ApiResponse<null>);
      return;
    }

    // If setting as primary, unset other primaries
    if (is_primary) {
      await query(`
        UPDATE config.config_owners
        SET is_primary = false
        WHERE config_section = $1
      `, [config_section]);
    }

    const owner = await queryOne<ConfigOwner>(`
      INSERT INTO config.config_owners (
        config_section, owner_user_id, is_primary, can_delegate, notification_email
      )
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (config_section, owner_user_id)
      DO UPDATE SET
        is_primary = EXCLUDED.is_primary,
        can_delegate = EXCLUDED.can_delegate,
        notification_email = EXCLUDED.notification_email,
        updated_at = NOW()
      RETURNING *
    `, [config_section, owner_user_id, is_primary, can_delegate, notification_email || null]);

    res.status(201).json({
      success: true,
      data: owner,
      message: 'Config owner added'
    });
  } catch (error) {
    console.error('Add config owner error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

/**
 * DELETE /api/workflow/config-owners/:id
 * Remove a config owner
 */
router.delete('/config-owners/:id', authenticateToken, requireActionAccess('config.manage'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await query(`
      DELETE FROM config.config_owners WHERE id = $1 RETURNING *
    `, [id]);

    if (result.length === 0) {
      res.status(404).json({
        success: false,
        error: 'Config owner not found'
      } as ApiResponse<null>);
      return;
    }

    res.json({
      success: true,
      message: 'Config owner removed'
    });
  } catch (error) {
    console.error('Delete config owner error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

// =====================================================
// CONFIG VERSION HISTORY
// =====================================================

/**
 * GET /api/workflow/history/:section/:key
 * Get version history for a config item
 */
router.get('/history/:section/:key', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { section, key } = req.params;

    const versions = await query<ConfigVersion>(`
      SELECT
        v.id, v.config_section, v.config_key, v.value,
        v.version_number, v.change_request_id,
        v.created_by, u.full_name as creator_name,
        v.notes, v.is_current, v.created_at
      FROM config.config_versions v
      LEFT JOIN core.users u ON u.id = v.created_by
      WHERE v.config_section = $1 AND v.config_key = $2
      ORDER BY v.version_number DESC
    `, [section, key]);

    res.json({
      success: true,
      data: versions
    });
  } catch (error) {
    console.error('Get config history error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

/**
 * GET /api/workflow/stats
 * Get workflow statistics (pending counts, etc.)
 */
router.get('/stats', authenticateToken, async (req: Request, res: Response) => {
  try {
    // Get overall stats
    const stats = await queryOne<{
      total_pending: string;
      total_approved: string;
      total_rejected: string;
      my_pending: string;
      awaiting_my_approval: string;
    }>(`
      SELECT
        COUNT(*) FILTER (WHERE status = 'pending') as total_pending,
        COUNT(*) FILTER (WHERE status = 'approved') as total_approved,
        COUNT(*) FILTER (WHERE status = 'rejected') as total_rejected,
        COUNT(*) FILTER (WHERE status = 'pending' AND requested_by = $1) as my_pending,
        COUNT(*) FILTER (WHERE status = 'pending' AND config_section IN (
          SELECT config_section FROM config.config_owners WHERE owner_user_id = $1
        )) as awaiting_my_approval
      FROM config.change_requests
    `, [req.user?.userId]);

    // Get per-section counts
    const sectionStats = await query<{
      config_section: string;
      pending: string;
      approved: string;
      rejected: string;
    }>(`
      SELECT
        config_section,
        COUNT(*) FILTER (WHERE status = 'pending') as pending,
        COUNT(*) FILTER (WHERE status = 'approved') as approved,
        COUNT(*) FILTER (WHERE status = 'rejected') as rejected
      FROM config.change_requests
      GROUP BY config_section
    `);

    res.json({
      success: true,
      data: {
        totalPending: parseInt(stats?.total_pending || '0'),
        totalApproved: parseInt(stats?.total_approved || '0'),
        totalRejected: parseInt(stats?.total_rejected || '0'),
        myPending: parseInt(stats?.my_pending || '0'),
        awaitingMyApproval: parseInt(stats?.awaiting_my_approval || '0'),
        bySection: sectionStats.reduce((acc, s) => {
          acc[s.config_section] = {
            pending: parseInt(s.pending),
            approved: parseInt(s.approved),
            rejected: parseInt(s.rejected)
          };
          return acc;
        }, {} as Record<string, { pending: number; approved: number; rejected: number }>)
      }
    });
  } catch (error) {
    console.error('Get workflow stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse<null>);
  }
});

export default router;
