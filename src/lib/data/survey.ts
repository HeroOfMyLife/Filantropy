import { getSupabaseClient } from '@/lib/supabase'
import type { CauseSlug } from './causes'

export interface SurveyAnswers {
  commitment: 'once' | 'weekly' | 'ongoing'
  workStyle: 'physical' | 'behind-the-scenes' | 'either'
  peopleFacing: 'people' | 'independent' | 'either'
  skills: string[]
  causes: CauseSlug[]
  travel: 'nearby' | 'city' | 'anywhere'
}

export type CauseScores = Partial<Record<CauseSlug, number>>

const SKILL_CAUSE_WEIGHTS: Record<string, CauseScores> = {
  teaching: { education: 2 },
  manual: { environment: 1, 'skills-training': 2 },
  healthcare: { health: 2, seniors: 1 },
  digital: { 'skills-training': 2 },
  organizing: { community: 2 },
}

/** Turns the 6 quiz answers into a cause -> score map. Direct cause picks carry the most
 *  weight; skills, work style and people-preference add smaller nudges toward causes that
 *  tend to need that kind of volunteer. Deterministic and simple by design — this is a
 *  matching heuristic for a demo, not a ranking model. */
export function computeCauseScores(answers: SurveyAnswers): CauseScores {
  const scores: CauseScores = {}
  const add = (slug: string, amount: number) => {
    scores[slug as CauseSlug] = (scores[slug as CauseSlug] ?? 0) + amount
  }

  for (const slug of answers.causes) add(slug, 3)

  for (const skill of answers.skills) {
    const weights = SKILL_CAUSE_WEIGHTS[skill]
    if (!weights) continue
    for (const [slug, amount] of Object.entries(weights)) add(slug, amount!)
  }

  if (answers.workStyle === 'physical') {
    add('environment', 1)
    add('animal-welfare', 1)
  } else if (answers.workStyle === 'behind-the-scenes') {
    add('skills-training', 1)
    add('community', 1)
  }

  if (answers.peopleFacing === 'people') {
    add('seniors', 1)
    add('education', 1)
    add('community', 1)
  } else if (answers.peopleFacing === 'independent') {
    add('environment', 1)
  }

  return scores
}

/** The cause with the highest score gets a friendly archetype label for the dashboard —
 *  purely cosmetic, derived from cause_scores rather than stored separately. */
const ARCHETYPES: Record<CauseSlug, string> = {
  environment: 'The Green Thumb',
  education: 'The Educator',
  seniors: 'The Caregiver',
  'animal-welfare': 'The Protector',
  health: 'The Healer',
  'skills-training': 'The Builder',
  community: 'The Connector',
}

export function archetypeFromScores(scores: CauseScores): string | null {
  const entries = Object.entries(scores) as [CauseSlug, number][]
  if (entries.length === 0) return null
  const [topSlug] = entries.sort((a, b) => b[1] - a[1])[0]
  return ARCHETYPES[topSlug] ?? null
}

export async function saveSurveyResponse(profileId: string, answers: SurveyAnswers) {
  const causeScores = computeCauseScores(answers)
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('survey_responses')
    .insert({ profile_id: profileId, answers, cause_scores: causeScores })
  if (error) throw error
  return causeScores
}

export async function getLatestCauseScores(profileId: string): Promise<CauseScores | null> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('survey_responses')
    .select('cause_scores')
    .eq('profile_id', profileId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw error
  return (data?.cause_scores as CauseScores) ?? null
}
