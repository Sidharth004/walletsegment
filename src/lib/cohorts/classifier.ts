import { WalletAnalysis, CohortTag, CohortRule, CohortDefinition } from '@/types';
import { COHORT_DEFINITIONS } from './definitions';

/**
 * Evaluates a single cohort rule against wallet data
 * @param walletData Wallet analysis data
 * @param rule Cohort rule to evaluate
 * @returns true if wallet satisfies the rule
 */
function evaluateRule(
  walletData: Omit<WalletAnalysis, 'cohorts'>,
  rule: CohortRule
): boolean {
  const fieldValue = walletData[rule.field];

  // Handle non-numeric fields
  if (typeof fieldValue !== 'number') {
    return false;
  }

  switch (rule.operator) {
    case 'gt':
      return fieldValue > (rule.value as number);

    case 'lt':
      return fieldValue < (rule.value as number);

    case 'eq':
      return fieldValue === (rule.value as number);

    case 'between':
      if (Array.isArray(rule.value) && rule.value.length === 2) {
        const [min, max] = rule.value;
        return fieldValue >= min && fieldValue <= max;
      }
      return false;

    default:
      return false;
  }
}

/**
 * Checks if a wallet matches all rules of a cohort definition
 * @param walletData Wallet analysis data
 * @param cohortDef Cohort definition with rules
 * @returns true if wallet matches all rules (AND logic)
 */
function matchesCohort(
  walletData: Omit<WalletAnalysis, 'cohorts'>,
  cohortDef: CohortDefinition
): boolean {
  // All rules must be satisfied (AND logic)
  return cohortDef.rules.every((rule) => evaluateRule(walletData, rule));
}

/**
 * Classifies a wallet into matching cohorts based on predefined rules
 * @param walletData Wallet analysis data (without cohorts)
 * @returns Array of cohort tags the wallet belongs to
 */
export function classifyWallet(
  walletData: Omit<WalletAnalysis, 'cohorts'>
): CohortTag[] {
  const matchingCohorts: CohortTag[] = [];

  for (const cohortDef of COHORT_DEFINITIONS) {
    if (matchesCohort(walletData, cohortDef)) {
      matchingCohorts.push({
        id: cohortDef.id,
        name: cohortDef.name,
        color: cohortDef.color,
      });
    }
  }

  return matchingCohorts;
}

/**
 * Adds cohort classifications to wallet analysis data
 * @param walletData Wallet analysis data without cohorts
 * @returns Complete WalletAnalysis with cohort tags
 */
export function analyzeAndClassify(
  walletData: Omit<WalletAnalysis, 'cohorts'>
): WalletAnalysis {
  const cohorts = classifyWallet(walletData);

  return {
    ...walletData,
    cohorts,
  };
}

/**
 * Batch classifies multiple wallets
 * @param walletsData Array of wallet data without cohorts
 * @returns Array of complete WalletAnalysis with cohorts
 */
export function batchClassify(
  walletsData: Omit<WalletAnalysis, 'cohorts'>[]
): WalletAnalysis[] {
  return walletsData.map((walletData) => analyzeAndClassify(walletData));
}
