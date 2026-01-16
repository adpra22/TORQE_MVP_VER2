import { Router, Request, Response } from 'express';
import { query, queryOne } from '../db/client.js';
// import { authenticateToken } from '../middleware/auth.js'; // Disabled for mock data mode
import {
  mockIncidents,
  mockIncidentComments,
  mockIncidentHistory,
  calculateIncidentStats
} from '../data/mockIncidents.js';
import type {
  Incident,
  IncidentComment,
  IncidentHistory,
  IncidentStats,
  CreateIncidentDTO,
  UpdateIncidentDTO,
  CreateCommentDTO,
  ApiResponse,
  PaginatedResponse
} from '../types/index.js';

const router = Router();

// Flag to use mock data (set to true if DB tables don't exist)
let useMockData = true;

// =====================================================
// INCIDENTS CRUD
// =====================================================

/**
 * GET /api/incidents
 * List incidents with filtering and pagination
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      page = '1',
      pageSize = '20',
      status,
      severity,
      category,
      assigned_to,
      file_type,
      measure_id,
      search,
      sort_by = 'created_at',
      sort_dir = 'desc'
    } = req.query;

    const pageNum = parseInt(page as string);
    const size = Math.min(parseInt(pageSize as string), 100);
    const offset = (pageNum - 1) * size;

    // Try database first, fall back to mock
    if (!useMockData) {
      try {
        const conditions: string[] = ['1=1'];
        const params: any[] = [];
        let paramIndex = 1;

        if (status) {
          conditions.push(`i.status = $${paramIndex++}`);
          params.push(status);
        }
        if (severity) {
          conditions.push(`i.severity = $${paramIndex++}`);
          params.push(severity);
        }
        if (file_type) {
          conditions.push(`i.file_type = $${paramIndex++}`);
          params.push(file_type);
        }
        if (search) {
          conditions.push(`(i.incident_number ILIKE $${paramIndex} OR i.title ILIKE $${paramIndex})`);
          params.push(`%${search}%`);
          paramIndex++;
        }

        const whereClause = conditions.join(' AND ');
        const allowedSorts = ['created_at', 'updated_at', 'severity', 'status', 'due_date'];
        const sortColumn = allowedSorts.includes(sort_by as string) ? sort_by : 'created_at';
        const sortDirection = sort_dir === 'asc' ? 'ASC' : 'DESC';

        const countResult = await queryOne<{ count: string }>(
          `SELECT COUNT(*) as count FROM core.incidents i WHERE ${whereClause}`,
          params
        );
        const total = parseInt(countResult?.count || '0');

        const incidents = await query<Incident>(`
          SELECT i.*, u.full_name as assigned_to_name, r.full_name as reporter_name
          FROM core.incidents i
          LEFT JOIN core.users u ON u.id = i.assigned_to
          LEFT JOIN core.users r ON r.id = i.reporter_id
          WHERE ${whereClause}
          ORDER BY i.${sortColumn} ${sortDirection}
          LIMIT $${paramIndex++} OFFSET $${paramIndex}
        `, [...params, size, offset]);

        res.json({
          success: true,
          data: incidents,
          pagination: { total, page: pageNum, pageSize: size, totalPages: Math.ceil(total / size) }
        });
        return;
      } catch (dbError) {
        console.log('Database query failed, using mock data:', (dbError as Error).message);
        useMockData = true;
      }
    }

    // Mock data fallback
    let filtered = [...mockIncidents];

    if (status && status !== 'all') {
      filtered = filtered.filter(i => i.status === status);
    }
    if (severity && severity !== 'all') {
      filtered = filtered.filter(i => i.severity === severity);
    }
    if (file_type && file_type !== 'all') {
      filtered = filtered.filter(i => i.file_type === file_type);
    }
    if (measure_id) {
      filtered = filtered.filter(i => i.measure_id === measure_id);
    }
    if (search) {
      const s = (search as string).toLowerCase();
      filtered = filtered.filter(i =>
        i.incident_number.toLowerCase().includes(s) ||
        i.title.toLowerCase().includes(s) ||
        (i.measure_id && i.measure_id.toLowerCase().includes(s))
      );
    }

    // Sort
    const sortField = sort_by as keyof typeof mockIncidents[0] || 'created_at';
    filtered.sort((a, b) => {
      const aVal = a[sortField] || '';
      const bVal = b[sortField] || '';
      const cmp = String(aVal).localeCompare(String(bVal));
      return sort_dir === 'asc' ? cmp : -cmp;
    });

    const total = filtered.length;
    const paged = filtered.slice(offset, offset + size);

    res.json({
      success: true,
      data: paged,
      pagination: { total, page: pageNum, pageSize: size, totalPages: Math.ceil(total / size) }
    });
  } catch (error) {
    console.error('Get incidents error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/incidents/stats
 * Get incident statistics
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    if (!useMockData) {
      try {
        const stats = await queryOne<any>(`
          SELECT
            COUNT(*) as total,
            COUNT(*) FILTER (WHERE status = 'open') as open,
            COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress,
            COUNT(*) FILTER (WHERE status = 'pending') as pending,
            COUNT(*) FILTER (WHERE status = 'resolved') as resolved,
            COUNT(*) FILTER (WHERE status = 'closed') as closed,
            COUNT(*) FILTER (WHERE sla_breach = true) as sla_breached,
            AVG(time_to_resolution_minutes) / 60 as avg_resolution_hours
          FROM core.incidents
        `);

        const severityStats = await query<{ severity: string; count: string }>(
          `SELECT severity, COUNT(*) as count FROM core.incidents GROUP BY severity`
        );
        const categoryStats = await query<{ category: string; count: string }>(
          `SELECT category, COUNT(*) as count FROM core.incidents GROUP BY category`
        );
        const fileTypeStats = await query<{ file_type: string; count: string }>(
          `SELECT file_type, COUNT(*) as count FROM core.incidents WHERE file_type IS NOT NULL GROUP BY file_type`
        );

        const result: IncidentStats = {
          total: parseInt(stats?.total || '0'),
          open: parseInt(stats?.open || '0'),
          in_progress: parseInt(stats?.in_progress || '0'),
          pending: parseInt(stats?.pending || '0'),
          resolved: parseInt(stats?.resolved || '0'),
          closed: parseInt(stats?.closed || '0'),
          by_severity: severityStats.reduce((acc, s) => {
            acc[s.severity] = parseInt(s.count);
            return acc;
          }, {} as Record<string, number>),
          by_category: categoryStats.reduce((acc, c) => {
            acc[c.category] = parseInt(c.count);
            return acc;
          }, {} as Record<string, number>),
          by_file_type: fileTypeStats.reduce((acc, f) => {
            acc[f.file_type] = parseInt(f.count);
            return acc;
          }, {} as Record<string, number>),
          sla_breached: parseInt(stats?.sla_breached || '0'),
          avg_resolution_hours: parseFloat(stats?.avg_resolution_hours || '0'),
        };

        res.json({ success: true, data: result });
        return;
      } catch (dbError) {
        console.log('Stats query failed, using mock data');
        useMockData = true;
      }
    }

    // Mock stats
    const stats = calculateIncidentStats(mockIncidents);
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Get incident stats error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/incidents/:id
 * Get single incident with history and comments
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!useMockData) {
      try {
        const incident = await queryOne<Incident>(`
          SELECT i.*, u.full_name as assigned_to_name, r.full_name as reporter_name
          FROM core.incidents i
          LEFT JOIN core.users u ON u.id = i.assigned_to
          LEFT JOIN core.users r ON r.id = i.reporter_id
          WHERE i.id = $1 OR i.incident_number = $1
        `, [id]);

        if (!incident) {
          res.status(404).json({ success: false, error: 'Incident not found' });
          return;
        }

        const history = await query<IncidentHistory>(`
          SELECT h.*, u.full_name as actor_name
          FROM core.incident_history h
          LEFT JOIN core.users u ON u.id = h.action_by
          WHERE h.incident_id = $1
          ORDER BY h.created_at DESC
        `, [incident.id]);

        const comments = await query<IncidentComment>(`
          SELECT c.*, u.full_name as author_name
          FROM core.incident_comments c
          LEFT JOIN core.users u ON u.id = c.author_id
          WHERE c.incident_id = $1
          ORDER BY c.created_at ASC
        `, [incident.id]);

        res.json({ success: true, data: { ...incident, history, comments } });
        return;
      } catch (dbError) {
        console.log('Get incident failed, using mock');
        useMockData = true;
      }
    }

    // Mock data
    const incident = mockIncidents.find(i => i.id === id || i.incident_number === id);
    if (!incident) {
      res.status(404).json({ success: false, error: 'Incident not found' });
      return;
    }

    const comments = mockIncidentComments.filter(c => c.incident_id === incident.id);
    const history = mockIncidentHistory.filter(h => h.incident_id === incident.id);

    res.json({ success: true, data: { ...incident, history, comments } });
  } catch (error) {
    console.error('Get incident error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * POST /api/incidents
 * Create new incident
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const data = req.body as CreateIncidentDTO;

    if (!data.title) {
      res.status(400).json({ success: false, error: 'Title is required' });
      return;
    }

    if (!useMockData) {
      try {
        const incident = await queryOne<Incident>(`
          INSERT INTO core.incidents (
            title, description, category, severity, priority,
            assigned_to, due_date, measure_id, file_type, oba_category,
            measure_value, errant_record_count, reporter_id
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
          RETURNING *
        `, [
          data.title, data.description, data.category || 'data_quality',
          data.severity || 'Medium', data.priority || 'normal',
          data.assigned_to, data.due_date, data.measure_id,
          data.file_type, data.oba_category, data.measure_value,
          data.errant_record_count, req.user?.userId
        ]);

        res.status(201).json({ success: true, data: incident });
        return;
      } catch (dbError) {
        console.log('Create incident failed, using mock');
        useMockData = true;
      }
    }

    // Mock create
    const newIncident = {
      id: `inc-${Date.now()}`,
      incident_number: `INC-2026-${String(mockIncidents.length + 1).padStart(4, '0')}`,
      title: data.title,
      description: data.description || null,
      category: data.category || 'data_quality',
      severity: (data.severity || 'Medium') as any,
      status: 'open' as const,
      priority: data.priority || 'normal',
      assigned_to: data.assigned_to || null,
      assigned_to_name: null,
      reporter_id: req.user?.userId || 'user-001',
      reporter_name: 'Current User',
      resolution: null,
      resolution_notes: null,
      external_id: null,
      external_key: null,
      external_url: null,
      measure_id: data.measure_id || null,
      file_type: data.file_type || null,
      oba_category: data.oba_category || null,
      measure_value: data.measure_value || null,
      errant_record_count: data.errant_record_count || null,
      due_date: data.due_date || null,
      resolved_at: null,
      time_to_resolution_minutes: null,
      sla_breach: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    mockIncidents.unshift(newIncident);

    res.status(201).json({ success: true, data: newIncident });
  } catch (error) {
    console.error('Create incident error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * PATCH /api/incidents/:id
 * Update incident
 */
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body as UpdateIncidentDTO;

    if (!useMockData) {
      try {
        const updates: string[] = [];
        const params: any[] = [];
        let paramIndex = 1;

        if (data.status !== undefined) { updates.push(`status = $${paramIndex++}`); params.push(data.status); }
        if (data.severity !== undefined) { updates.push(`severity = $${paramIndex++}`); params.push(data.severity); }
        if (data.assigned_to !== undefined) { updates.push(`assigned_to = $${paramIndex++}`); params.push(data.assigned_to); }
        if (data.resolution_notes !== undefined) { updates.push(`resolution_notes = $${paramIndex++}`); params.push(data.resolution_notes); }

        if (data.status === 'resolved') updates.push(`resolved_at = NOW()`);
        if (updates.length === 0) {
          res.status(400).json({ success: false, error: 'No fields to update' });
          return;
        }

        updates.push('updated_at = NOW()');
        const incident = await queryOne<Incident>(`
          UPDATE core.incidents SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *
        `, [...params, id]);

        res.json({ success: true, data: incident });
        return;
      } catch (dbError) {
        console.log('Update incident failed, using mock');
        useMockData = true;
      }
    }

    // Mock update
    const idx = mockIncidents.findIndex(i => i.id === id || i.incident_number === id);
    if (idx === -1) {
      res.status(404).json({ success: false, error: 'Incident not found' });
      return;
    }

    const updated = { ...mockIncidents[idx], ...data, updated_at: new Date().toISOString() };
    mockIncidents[idx] = updated;

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Update incident error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * POST /api/incidents/:id/comments
 * Add comment to incident
 */
router.post('/:id/comments', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { content, is_internal = false } = req.body as CreateCommentDTO;

    if (!content) {
      res.status(400).json({ success: false, error: 'Content is required' });
      return;
    }

    // Mock comment
    const newComment = {
      id: `comment-${Date.now()}`,
      incident_id: id,
      content,
      author_id: req.user?.userId || 'user-001',
      author_name: 'Current User',
      is_internal,
      created_at: new Date().toISOString(),
    };

    mockIncidentComments.push(newComment);

    res.status(201).json({ success: true, data: newComment });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/incidents/:id/comments
 */
router.get('/:id/comments', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const comments = mockIncidentComments.filter(c => c.incident_id === id);
    res.json({ success: true, data: comments });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/incidents/:id/history
 */
router.get('/:id/history', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const history = mockIncidentHistory.filter(h => h.incident_id === id);
    res.json({ success: true, data: history });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
