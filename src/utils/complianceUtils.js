import { COMPLIANCE_RULES } from '../data/complianceRules';

export const runComplianceCheck = (medicines) => {
  const violations = [];
  const warnings = [];
  const passed = [];
  
  COMPLIANCE_RULES.forEach(rule => {
    const affected = medicines.filter(m => rule.check(m, medicines));
    
    if (affected.length > 0) {
      if (rule.severity === "CRITICAL") {
        violations.push({ ...rule, affected });
      } else {
        warnings.push({ ...rule, affected });
      }
    } else {
      passed.push(rule);
    }
  });

  const totalChecks = COMPLIANCE_RULES.length;
  const complianceScore = Math.round((passed.length / totalChecks) * 100);
  
  const summary = {
    totalChecks,
    violations: violations.length,
    warnings: warnings.length,
    passed: passed.length,
    complianceScore
  };

  return { violations, warnings, passed, summary };
};

export const getComplianceStatus = (score) => {
  if (score >= 90) return { label: "Compliant", color: "green", bg: "bg-green-500" };
  if (score >= 70) return { label: "Attention Required", color: "amber", bg: "bg-amber-500" };
  if (score >= 50) return { label: "Non-Compliant", color: "orange", bg: "bg-orange-500" };
  return { label: "Critical", color: "red", bg: "bg-red-500" };
};
