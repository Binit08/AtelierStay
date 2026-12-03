import { getTemporalClient, resetTemporalClient } from './temporalClient';

export interface WorkflowRunSummary {
  workflowId: string;
  runId: string;
  status: string;
  taskQueue: string;
  historyLength: number;
  startTime: string;
  closeTime?: string;
}

const MAX_LISTED_WORKFLOWS = 15;

export function getTemporalUiBaseUrl(): string {
  return process.env.TEMPORAL_UI_URL || 'http://localhost:8233';
}

export function getTemporalNamespace(): string {
  return process.env.TEMPORAL_NAMESPACE || 'default';
}

/** Fetches recent compareHotelRatesWorkflow executions from the Temporal server. */
export async function listRecentWorkflows(): Promise<WorkflowRunSummary[]> {
  const client = await getTemporalClient();
  const runs: WorkflowRunSummary[] = [];

  try {
    const iterable = client.workflow.list({
      query: 'WorkflowType = "compareHotelRatesWorkflow"',
    });

    for await (const info of iterable) {
      runs.push({
        workflowId: info.workflowId,
        runId: info.runId,
        status: info.status.name,
        taskQueue: info.taskQueue,
        historyLength: info.historyLength,
        startTime: info.startTime.toISOString(),
        closeTime: info.closeTime?.toISOString(),
      });
      if (runs.length >= MAX_LISTED_WORKFLOWS) {
        break;
      }
    }
  } catch (error) {
    resetTemporalClient();
    throw error;
  }

  return runs;
}
