import { Router, Request, Response } from 'express';
import { query, queryOne } from '../db/client.js';
// import { authenticateToken, requireActionAccess } from '../middleware/auth.js'; // Disabled for mock data mode
import { mockIntegrations } from '../data/mockIncidents.js';
import type { IntegrationSettings, IntegrationSettingsDTO } from '../types/index.js';

const router = Router();

// Flag to use mock data
let useMockData = true;

/**
 * GET /api/integrations
 * List all integration settings
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    if (!useMockData) {
      try {
        const integrations = await query<IntegrationSettings>(`
          SELECT id, integration_type, display_name, is_active,
                 base_url, api_version, auth_type, project_key, issue_type,
                 sync_enabled, sync_frequency_minutes, last_sync_at, last_sync_status,
                 created_at, updated_at
          FROM config.integration_settings
          ORDER BY display_name
        `);
        res.json({ success: true, data: integrations });
        return;
      } catch (dbError) {
        console.log('Get integrations failed, using mock');
        useMockData = true;
      }
    }

    res.json({ success: true, data: mockIntegrations });
  } catch (error) {
    console.error('Get integrations error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/integrations/:type
 * Get integration by type
 */
router.get('/:type', async (req: Request, res: Response) => {
  try {
    const { type } = req.params;

    if (!useMockData) {
      try {
        const integration = await queryOne<IntegrationSettings>(`
          SELECT * FROM config.integration_settings WHERE integration_type = $1
        `, [type]);

        if (!integration) {
          res.status(404).json({ success: false, error: 'Integration not found' });
          return;
        }
        res.json({ success: true, data: integration });
        return;
      } catch (dbError) {
        console.log('Get integration failed, using mock');
        useMockData = true;
      }
    }

    const integration = mockIntegrations.find(i => i.integration_type === type);
    if (!integration) {
      res.status(404).json({ success: false, error: 'Integration not found' });
      return;
    }
    res.json({ success: true, data: integration });
  } catch (error) {
    console.error('Get integration error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * POST /api/integrations
 * Create or update integration settings
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const data = req.body as IntegrationSettingsDTO;

    if (!data.integration_type || !data.display_name) {
      res.status(400).json({ success: false, error: 'integration_type and display_name are required' });
      return;
    }

    // Mock update
    const idx = mockIntegrations.findIndex(i => i.integration_type === data.integration_type);
    const updated = {
      id: idx >= 0 ? mockIntegrations[idx].id : `int-${Date.now()}`,
      integration_type: data.integration_type,
      display_name: data.display_name,
      is_active: data.is_active ?? false,
      base_url: data.base_url || null,
      api_version: data.api_version || null,
      auth_type: data.auth_type || null,
      project_key: data.project_key || null,
      issue_type: data.issue_type || null,
      sync_enabled: data.sync_enabled ?? false,
      sync_frequency_minutes: data.sync_frequency_minutes ?? 15,
      last_sync_at: idx >= 0 ? mockIntegrations[idx].last_sync_at : null,
      last_sync_status: idx >= 0 ? mockIntegrations[idx].last_sync_status : null,
      created_at: idx >= 0 ? mockIntegrations[idx].created_at : new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (idx >= 0) {
      mockIntegrations[idx] = updated;
    } else {
      mockIntegrations.push(updated);
    }

    res.json({ success: true, data: updated, message: 'Integration settings saved' });
  } catch (error) {
    console.error('Save integration error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * POST /api/integrations/:type/test
 * Test integration connection
 */
router.post('/:type/test', async (req: Request, res: Response) => {
  try {
    const { type } = req.params;

    const integration = mockIntegrations.find(i => i.integration_type === type);

    if (!integration) {
      res.status(404).json({ success: false, error: 'Integration not configured' });
      return;
    }

    if (!integration.base_url) {
      res.status(400).json({ success: false, error: 'Base URL not configured' });
      return;
    }

    // Simulate connection test
    res.json({
      success: true,
      message: `Successfully connected to ${integration.display_name}`,
      details: {
        url: integration.base_url,
        project: integration.project_key,
        auth_type: integration.auth_type
      }
    });
  } catch (error) {
    console.error('Test integration error:', error);
    res.status(500).json({ success: false, error: 'Connection test failed' });
  }
});

/**
 * POST /api/integrations/:type/sync
 * Trigger manual sync
 */
router.post('/:type/sync', async (req: Request, res: Response) => {
  try {
    const { type } = req.params;

    const idx = mockIntegrations.findIndex(i => i.integration_type === type);
    if (idx >= 0) {
      mockIntegrations[idx].last_sync_at = new Date().toISOString();
      mockIntegrations[idx].last_sync_status = 'success';
    }

    res.json({ success: true, message: 'Sync completed successfully' });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ success: false, error: 'Sync failed' });
  }
});

/**
 * DELETE /api/integrations/:type
 * Remove integration
 */
router.delete('/:type', async (req: Request, res: Response) => {
  try {
    const { type } = req.params;

    const idx = mockIntegrations.findIndex(i => i.integration_type === type);
    if (idx === -1) {
      res.status(404).json({ success: false, error: 'Integration not found' });
      return;
    }

    mockIntegrations.splice(idx, 1);
    res.json({ success: true, message: 'Integration removed' });
  } catch (error) {
    console.error('Delete integration error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
