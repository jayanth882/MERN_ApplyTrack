import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost:5173',
});

globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Node = dom.window.Node;
Object.defineProperty(globalThis, 'navigator', {
  value: dom.window.navigator,
  configurable: true,
});

const { act, cleanup, renderHook, waitFor } = await import('@testing-library/react');
const { useApplications } = await import('../src/hooks/useApplications.js');

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('useApplications hook', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    cleanup();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    cleanup();
  });

  it('ignores stale out-of-order fetch responses when filters change', async () => {
    const firstListDeferred = deferred();
    let listCallCount = 0;

    globalThis.fetch = (url) => {
      const target = String(url);
      if (target.startsWith('/api/applications/stats')) {
        return Promise.resolve(jsonResponse({ data: { total: 1, byStatus: {} } }));
      }
      if (target.startsWith('/api/health')) {
        return Promise.resolve(jsonResponse({ status: 'ok', database: 'connected' }));
      }
      listCallCount += 1;
      if (listCallCount === 1) {
        return firstListDeferred.promise;
      }
      return Promise.resolve(
        jsonResponse({
          data: [{ _id: 'new-1', company: 'Fresh Corp', status: 'Offer' }],
        })
      );
    };

    const { result } = renderHook(() => useApplications({ onToast: () => {} }));

    await act(async () => {
      result.current.updateFilter('status', 'Offer');
    });

    await waitFor(() => {
      assert.equal(result.current.applications.length, 1);
      assert.equal(result.current.applications[0].company, 'Fresh Corp');
    });

    // Resolve the slower first request afterwards; hook must ignore stale data
    await act(async () => {
      firstListDeferred.resolve(
        jsonResponse({
          data: [{ _id: 'stale-1', company: 'Stale Corp', status: 'Applied' }],
        })
      );
    });

    assert.equal(result.current.applications.length, 1);
    assert.equal(result.current.applications[0].company, 'Fresh Corp');
  });

  it('surfaces error toasts and resets loading flags on failed mutations', async () => {
    const toasts = [];
    globalThis.fetch = (url, options = {}) => {
      const target = String(url);
      const method = options.method || 'GET';

      if (method === 'GET' && target.startsWith('/api/applications/stats')) {
        return Promise.resolve(jsonResponse({ data: { total: 1, byStatus: {} } }));
      }
      if (method === 'GET' && target.startsWith('/api/health')) {
        return Promise.resolve(jsonResponse({ status: 'ok', database: 'connected' }));
      }
      if (method === 'GET' && target.startsWith('/api/applications')) {
        return Promise.resolve(
          jsonResponse({
            data: [{ _id: 'app-1', company: 'Stripe', role: 'SWE', status: 'Applied' }],
          })
        );
      }
      if (method === 'POST') {
        return Promise.resolve(jsonResponse({ error: 'Validation failed' }, 400));
      }
      if (method === 'PATCH') {
        return Promise.resolve(jsonResponse({ error: 'Status update failed' }, 500));
      }
      if (method === 'DELETE') {
        return Promise.resolve(jsonResponse({ error: 'Delete failed' }, 500));
      }
      return Promise.resolve(jsonResponse({}, 404));
    };

    const { result } = renderHook(() =>
      useApplications({
        onToast: (message, type = 'success') => toasts.push({ message, type }),
      })
    );

    await waitFor(() => {
      assert.equal(result.current.isLoading, false);
    });

    await assert.rejects(
      () => result.current.saveApplication(null, { company: 'Test', role: 'Dev' }),
      { message: 'Validation failed' }
    );
    assert.equal(result.current.isSubmitting, false);

    const statusResult = await result.current.changeApplicationStatus('app-1', 'Offer');
    assert.equal(statusResult, null);

    const deleteResult = await result.current.removeApplication({
      _id: 'app-1',
      company: 'Stripe',
    });
    assert.equal(deleteResult, false);
    assert.equal(result.current.isDeleting, false);

    assert.deepEqual(toasts, [
      { message: 'Validation failed', type: 'error' },
      { message: 'Status update failed', type: 'error' },
      { message: 'Delete failed', type: 'error' },
    ]);
  });
});
