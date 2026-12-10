import { create } from 'zustand';

import { isValidRulePayload } from '#features/admin-rules/store/useRulesStore/is-valid-rule-payload';
import { isValidRuleUpdate } from '#features/admin-rules/store/useRulesStore/is-valid-rule-update';
import { createRuleRepository } from '#features/admin-rules/store/useRulesStore/rule-repository';
import type { RulesState } from '#features/admin-rules/store/useRulesStore/types';
import { persistInBackground } from '#shared/adapters/persistence/persist-in-background';
import { encryptedPersistence } from '#shared/adapters/persistence/session';

export const useRulesStore = create<RulesState>()((set) => {
  const ruleRepository = createRuleRepository(encryptedPersistence);

  return {
    rules: [],

    addRule: (rule) => {
      if (!isValidRulePayload(rule)) {
        return;
      }

      const created = {
        ...rule,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      set((state) => ({ rules: [...state.rules, created] }));
      persistInBackground(ruleRepository.put(created));
    },

    updateRule: (id, updates) => {
      if (!isValidRuleUpdate(updates)) {
        return;
      }

      const current = useRulesStore.getState().rules;
      const next = current.map((rule) =>
        rule.id === id ? { ...rule, ...updates } : rule,
      );
      set({ rules: next });
      const updated = next.find((rule) => rule.id === id);
      if (updated !== undefined) {
        persistInBackground(ruleRepository.put(updated));
      }
    },

    deleteRule: (id) => {
      set((state) => ({ rules: state.rules.filter((rule) => rule.id !== id) }));
      persistInBackground(ruleRepository.delete(id));
    },
  };
});
