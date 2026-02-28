'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Copy, Check, Trash2, Key, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import {
  generateAPIKey,
  listAPIKeys,
  revokeAPIKey,
} from '@/actions/api-key.actions';

interface APIKeyItem {
  id: string;
  name: string;
  key_prefix: string;
  last_used_at: string | null;
  created_at: string;
  revoked_at: string | null;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Never';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function APIKeyManager() {
  const { toast } = useToast();
  const [keys, setKeys] = useState<APIKeyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<APIKeyItem | null>(null);
  const [revoking, setRevoking] = useState(false);
  const [keyName, setKeyName] = useState('');

  const fetchKeys = useCallback(async () => {
    const result = await listAPIKeys();
    if (result.success && result.data) {
      setKeys(result.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  const handleGenerate = async () => {
    setGenerating(true);
    const result = await generateAPIKey(keyName || undefined);
    setGenerating(false);

    if (result.success && result.data) {
      setNewKey(result.data.rawKey);
      setKeyName('');
      await fetchKeys();
    } else {
      toast(result.error ?? 'Failed to generate API key', 'error');
    }
  };

  const handleCopy = async () => {
    if (!newKey) return;
    await navigator.clipboard.writeText(newKey);
    setCopied(true);
    toast('API key copied to clipboard', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    setRevoking(true);
    const result = await revokeAPIKey(revokeTarget.id);
    setRevoking(false);

    if (result.success) {
      toast('API key revoked', 'success');
      setRevokeTarget(null);
      await fetchKeys();
    } else {
      toast(result.error ?? 'Failed to revoke API key', 'error');
    }
  };

  const activeKeys = keys.filter((k) => !k.revoked_at);
  const revokedKeys = keys.filter((k) => k.revoked_at);

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-lg border border-gray-200 bg-gray-50"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Generate new key section */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="text-base font-semibold text-gray-900">
          Generate New API Key
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Create a new key for programmatic access. You will only see the key once.
        </p>
        <div className="mt-4 flex gap-3">
          <input
            type="text"
            placeholder="Key name (optional)"
            value={keyName}
            onChange={(e) => setKeyName(e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            maxLength={50}
          />
          <Button
            onClick={handleGenerate}
            isLoading={generating}
            size="md"
          >
            <Plus className="mr-2 h-4 w-4" />
            Generate
          </Button>
        </div>
      </div>

      {/* Newly generated key display */}
      <AnimatePresence>
        {newKey ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-lg border border-amber-200 bg-amber-50 p-6"
          >
            <div className="mb-3 flex items-center gap-2 text-amber-800">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-sm font-semibold">
                Save this key now — it will not be shown again
              </span>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 overflow-x-auto rounded-md border border-amber-200 bg-white px-3 py-2 font-mono text-sm text-gray-900">
                {newKey}
              </code>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <button
              onClick={() => setNewKey(null)}
              className="mt-3 text-sm text-amber-700 underline hover:text-amber-900"
            >
              I have saved this key
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Active keys list */}
      {activeKeys.length > 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-6 py-4">
            <h3 className="text-base font-semibold text-gray-900">
              Active Keys
            </h3>
          </div>
          <div className="divide-y divide-gray-100">
            <AnimatePresence>
              {activeKeys.map((key) => (
                <motion.div
                  key={key.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center justify-between px-6 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                      <Key className="h-4 w-4 text-gray-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {key.name}
                      </p>
                      <p className="font-mono text-xs text-gray-500">
                        {key.key_prefix}...
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right text-xs text-gray-500">
                      <p>Created {formatDate(key.created_at)}</p>
                      <p>Last used {formatDate(key.last_used_at)}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRevokeTarget(key)}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      ) : null}

      {/* Empty state */}
      {activeKeys.length === 0 && !newKey ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            <Key className="h-6 w-6 text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-900">No API keys yet</p>
          <p className="mt-1 text-sm text-gray-500">
            Generate your first API key to get started.
          </p>
        </motion.div>
      ) : null}

      {/* Revoked keys (collapsed) */}
      {revokedKeys.length > 0 ? (
        <details className="rounded-lg border border-gray-200 bg-white">
          <summary className="cursor-pointer px-6 py-4 text-sm font-medium text-gray-500 hover:text-gray-700">
            Revoked keys ({revokedKeys.length})
          </summary>
          <div className="divide-y divide-gray-100 border-t border-gray-100">
            {revokedKeys.map((key) => (
              <div
                key={key.id}
                className="flex items-center justify-between px-6 py-4 opacity-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                    <Key className="h-4 w-4 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {key.name}
                    </p>
                    <p className="font-mono text-xs text-gray-400">
                      {key.key_prefix}...
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-600">
                  Revoked
                </span>
              </div>
            ))}
          </div>
        </details>
      ) : null}

      {/* Revoke confirmation modal */}
      <Modal
        isOpen={revokeTarget !== null}
        onClose={() => setRevokeTarget(null)}
        title="Revoke API Key"
      >
        <p className="text-sm text-gray-600">
          Are you sure you want to revoke{' '}
          <span className="font-semibold">{revokeTarget?.name}</span> (
          <code className="font-mono text-xs">{revokeTarget?.key_prefix}...</code>
          )? This action cannot be undone. Any integrations using this key will
          stop working immediately.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRevokeTarget(null)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleRevoke}
            isLoading={revoking}
          >
            Revoke Key
          </Button>
        </div>
      </Modal>
    </div>
  );
}
