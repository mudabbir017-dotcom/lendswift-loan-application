import { z } from 'zod';
import { STEPS } from '../config/steps';

const isEmpty = (v) => v === '' || v == null || v === false;
const EMP = ['Salaried', 'Self-Employed', 'Business Owner'];

export const validateField = (f, v, all) => {
  if (isEmpty(v)) return f.req ? `${f.label.replace(/ \(.*\)$/, '')} is required` : '';
  return f.check ? f.check(String(v), all) || '' : '';
};
const fieldSchema = (f, all) => z.any().superRefine((v, ctx) => {
  const message = validateField(f, v, all);
  if (message) ctx.addIssue({ code: 'custom', message });
});

// Step 5 is a discriminated union on employment type; every other step is a dynamic object schema.
// All schemas are rebuilt from the whole form state, so cross-step dependencies apply.
export default function buildSchema(stepId, all) {
  const step = STEPS.find((s) => s.id === stepId);
  if (stepId === 5 && EMP.includes(all.empType)) {
    const branch = (emp) => {
      const scope = { ...all, empType: emp }; const shape = {};
      step.fields.filter((f) => f.name !== 'empType' && (!f.show || f.show(scope))).forEach((f) => { shape[f.name] = fieldSchema(f, scope); });
      const empField = step.fields.find((f) => f.name === 'empType');
      shape.empType = z.literal(emp).superRefine((v, ctx) => { const m = validateField(empField, v, scope); if (m) ctx.addIssue({ code: 'custom', message: m }); });
      return z.object(shape).passthrough();
    };
    return z.discriminatedUnion('empType', EMP.map(branch));
  }
  return z.object({}).passthrough().superRefine((vals, ctx) => {
    (step?.fields || []).forEach((f) => {
      if (f.show && !f.show(all)) return;
      const message = validateField(f, vals[f.name], { ...all, ...vals });
      if (message) ctx.addIssue({ code: 'custom', path: [f.name], message });
    });
  });
}
