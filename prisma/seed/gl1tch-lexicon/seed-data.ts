export type GlitchLexiconRiskLevel =
  | 'low'
  | 'contextual'
  | 'sensitive'
  | 'restricted'
  | 'blocked';

export type GlitchLexiconSeedTerm = {
  slug: string;
  term: string;
  normalizedTerm?: string;
  displayTerm?: string;
  shortDefinition: string;
  longDefinition?: string;
  category: string;
  tags?: string[];
  variants?: string[];
  examples?: string[];
  firstSeenApprox?: string;
  platformContext?: string[];
  riskLevel: GlitchLexiconRiskLevel;
  safetyNote?: string;
  usageNote?: string;
  originNote?: string;
};

export function slugifyTerm(term: string): string {
  return term
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SELF_HARM_SAFETY_NOTE =
  'This may refer to self-harm language; respond with care, avoid normalization, and encourage immediate local crisis support when someone may be at risk.';
const SEXUAL_EUPHEMISM_SAFETY_NOTE =
  'This can reflect euphemistic sexual or assault context. Keep definitions educational and avoid explicit sexual detail.';
const SENSITIVE_CONTENT_SAFETY_NOTE =
  'This can appear in sensitive sexual-content contexts; keep explanations non-graphic and safety-focused.';
const NO_EVASION_USAGE_NOTE =
  'Documented for literacy and moderation context only, not for evasion or policy circumvention.';

export const GLITCH_LEXICON_CATEGORIES = [
  {
    slug: 'leetspeak-foundations',
    label: 'Leetspeak Foundations',
    description:
      'Legacy keyboard substitutions and shorthand that can reflect early internet and gaming communities.',
  },
  {
    slug: 'hacker-culture',
    label: 'Hacker Culture',
    description:
      'Security, hacking, and underground-computing jargon that may refer to technical or social identities.',
  },
  {
    slug: 'algospeak-self-harm',
    label: 'Algospeak Self-Harm',
    description:
      'Euphemisms that can reflect self-harm references in moderation-sensitive contexts.',
  },
  {
    slug: 'algospeak-sexual-content',
    label: 'Algospeak Sexual Content',
    description:
      'Substitutions and coded terms that may refer to sexual content or assault-adjacent topics.',
  },
  {
    slug: 'algospeak-platform-euphemisms',
    label: 'Algospeak Platform Euphemisms',
    description:
      'Indirect names and coded labels used to refer to platforms or moderation-sensitive topics.',
  },
  {
    slug: 'content-warnings-and-safety-tags',
    label: 'Content Warnings and Safety Tags',
    description:
      'Abbreviations used to mark safety context, visibility boundaries, or audience suitability.',
  },
  {
    slug: 'social-graph-and-boundary-signals',
    label: 'Social Graph and Boundary Signals',
    description:
      'Terms that can reflect social positioning, relationship cues, and interpersonal boundary-setting online.',
  },
  {
    slug: 'moderation-and-enforcement',
    label: 'Moderation and Enforcement',
    description:
      'Language describing platform moderation outcomes, enforcement mechanics, and visibility controls.',
  },
  {
    slug: 'memetic-tone-markers',
    label: 'Memetic Tone Markers',
    description:
      'Internet-native style words and slang that often appear as playful or ironic tone signals.',
  },
  {
    slug: 'animal-meme-slang',
    label: 'Animal Meme Slang',
    description:
      'Cute or anthropomorphic meme vocabulary often applied to animals and pet media.',
  },
  {
    slug: 'typography-stylization',
    label: 'Typography Stylization',
    description:
      'Visual text styling conventions that can reflect aesthetic communities and expressive formatting.',
  },
  {
    slug: 'typography-obfuscation-signals',
    label: 'Typography Obfuscation Signals',
    description:
      'Masking-oriented text transformations that can impact readability and moderation visibility.',
  },
] as const;

export const GLITCH_LEXICON_SEED_TERMS: GlitchLexiconSeedTerm[] = [
  // 6.1 Leetspeak
  {
    slug: slugifyTerm('l33t'),
    term: 'l33t',
    shortDefinition: 'May refer to elite status in early online gamer and hacker slang.',
    category: 'leetspeak-foundations',
    tags: ['leetspeak', 'status'],
    riskLevel: 'low',
    originNote: 'Popularized in bulletin-board and early multiplayer communities.',
  },
  {
    slug: slugifyTerm('1337'),
    term: '1337',
    shortDefinition: 'Numeric rendering of "leet" that can reflect insider internet identity.',
    category: 'leetspeak-foundations',
    tags: ['leetspeak', 'numeric-substitution'],
    variants: ['leet'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('h4x0r'),
    term: 'h4x0r',
    shortDefinition: 'Leetspeak form of "hacker," often appears as playful or exaggerated.',
    category: 'leetspeak-foundations',
    tags: ['leetspeak', 'hacker-jargon'],
    variants: ['haxor', 'hacker'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('h5x0r'),
    term: 'h5x0r',
    shortDefinition:
      'Variant spelling of "h4x0r" that can reflect stylized hacker-community slang.',
    category: 'leetspeak-foundations',
    tags: ['leetspeak', 'variant-spelling'],
    variants: ['h4x0r', 'haxor'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('pwn'),
    term: 'pwn',
    shortDefinition: 'Can reflect decisively defeating someone in games or argument culture.',
    category: 'leetspeak-foundations',
    tags: ['gaming', 'competitive-slang'],
    variants: ['own'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('pwned'),
    term: 'pwned',
    shortDefinition: 'Past-tense form of "pwn" for being heavily defeated or compromised.',
    category: 'leetspeak-foundations',
    tags: ['gaming', 'security-slang'],
    variants: ['owned'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('n00b'),
    term: 'n00b',
    shortDefinition: 'May refer to an inexperienced participant in gaming or online spaces.',
    category: 'leetspeak-foundations',
    tags: ['gaming', 'newcomer'],
    variants: ['noob', 'newbie'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('w00t'),
    term: 'w00t',
    shortDefinition: 'Excited interjection often appears as celebratory internet shorthand.',
    category: 'leetspeak-foundations',
    tags: ['reaction', 'celebration'],
    variants: ['woot'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('r0x0r'),
    term: 'r0x0r',
    shortDefinition: 'Leetspeak praise term meaning something can be very good.',
    category: 'leetspeak-foundations',
    tags: ['leetspeak', 'reaction'],
    variants: ['roxor', 'rocks'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('sux0r'),
    term: 'sux0r',
    shortDefinition: 'Leetspeak criticism term indicating something can be very bad.',
    category: 'leetspeak-foundations',
    tags: ['leetspeak', 'reaction'],
    variants: ['suxor', 'sucks'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('warez'),
    term: 'warez',
    shortDefinition: 'Historical slang that may refer to pirated software distributions.',
    category: 'leetspeak-foundations',
    tags: ['historical', 'piracy-slang'],
    riskLevel: 'sensitive',
    safetyNote: 'Historical term for piracy discourse; do not provide infringement guidance.',
    usageNote: 'Use only as historical context. No piracy instructions.',
  },
  {
    slug: slugifyTerm('pr0n'),
    term: 'pr0n',
    shortDefinition: 'Leetspeak euphemism that may refer to pornography.',
    category: 'leetspeak-foundations',
    tags: ['leetspeak', 'sexual-content'],
    variants: ['porn'],
    riskLevel: 'sensitive',
    safetyNote: SENSITIVE_CONTENT_SAFETY_NOTE,
  },
  {
    slug: slugifyTerm('teh'),
    term: 'teh',
    shortDefinition: 'Intentional misspelling of "the" often appears as ironic internet style.',
    category: 'leetspeak-foundations',
    tags: ['typo-meme', 'internet-style'],
    variants: ['the'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('zomg'),
    term: 'zomg',
    shortDefinition: 'Exaggerated reaction marker often appears as high-intensity surprise.',
    category: 'leetspeak-foundations',
    tags: ['reaction', 'exclamation'],
    variants: ['omg'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('kthx'),
    term: 'kthx',
    shortDefinition: 'Compressed phrase often appears as casual or sarcastic sign-off.',
    category: 'leetspeak-foundations',
    tags: ['chat-shorthand'],
    variants: ['k thx', 'ok thanks'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('plz'),
    term: 'plz',
    shortDefinition: 'Common shorthand for "please" in fast online conversations.',
    category: 'leetspeak-foundations',
    tags: ['chat-shorthand'],
    variants: ['pls', 'please'],
    riskLevel: 'low',
  },

  // 6.2 Hacker
  {
    slug: slugifyTerm('script kiddie'),
    term: 'script kiddie',
    shortDefinition:
      'May refer to someone using copied tools without deep technical understanding.',
    category: 'hacker-culture',
    tags: ['hacker-jargon', 'skill-level'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('black hat'),
    term: 'black hat',
    shortDefinition:
      'Can reflect malicious hacking identity focused on unauthorized exploitation.',
    category: 'hacker-culture',
    tags: ['security-identity'],
    riskLevel: 'restricted',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('white hat'),
    term: 'white hat',
    shortDefinition: 'May refer to ethical security practice and authorized testing work.',
    category: 'hacker-culture',
    tags: ['security-identity', 'defensive-security'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('gray hat'),
    term: 'gray hat',
    normalizedTerm: 'grey hat',
    shortDefinition:
      'Can reflect mixed-ethics security behavior between authorized and unauthorized activity.',
    category: 'hacker-culture',
    tags: ['security-identity', 'ethics'],
    variants: ['grey hat'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('phreaking'),
    term: 'phreaking',
    shortDefinition: 'Historical telecom hacking term that may refer to phone-system abuse.',
    category: 'hacker-culture',
    tags: ['historical', 'telecom-security'],
    riskLevel: 'restricted',
    usageNote: NO_EVASION_USAGE_NOTE,
    originNote: 'Associated with legacy analog-telephony exploitation culture.',
  },
  {
    slug: slugifyTerm('cypherpunk'),
    term: 'cypherpunk',
    shortDefinition:
      'May refer to privacy-first cryptography activism and anti-surveillance values.',
    category: 'hacker-culture',
    tags: ['privacy', 'crypto-culture'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('opsec'),
    term: 'opsec',
    displayTerm: 'OPSEC',
    shortDefinition: 'Abbreviation for operational security practices that reduce exposure risk.',
    category: 'hacker-culture',
    tags: ['security-practice', 'abbreviation'],
    variants: ['operational security'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('infosec'),
    term: 'infosec',
    displayTerm: 'INFOSEC',
    shortDefinition: 'Short form for information security as a professional and technical domain.',
    category: 'hacker-culture',
    tags: ['security-practice', 'abbreviation'],
    variants: ['information security'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('root'),
    term: 'root',
    shortDefinition: 'Can refer to highest privilege access in Unix-like systems.',
    category: 'hacker-culture',
    tags: ['system-access', 'privilege'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('shell'),
    term: 'shell',
    shortDefinition: 'May refer to command-line interface or remote command access context.',
    category: 'hacker-culture',
    tags: ['system-access', 'command-line'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('payload'),
    term: 'payload',
    shortDefinition:
      'Can reflect the action-carrying part of software, data, or exploit chains.',
    category: 'hacker-culture',
    tags: ['security-jargon', 'malware-context'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('exploit'),
    term: 'exploit',
    shortDefinition:
      'May refer to taking advantage of a vulnerability in software or systems.',
    category: 'hacker-culture',
    tags: ['vulnerability', 'security-jargon'],
    riskLevel: 'restricted',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('zero-day'),
    term: 'zero-day',
    shortDefinition:
      'Can refer to an unknown vulnerability with no available patch at disclosure time.',
    category: 'hacker-culture',
    tags: ['vulnerability', 'disclosure'],
    variants: ['0day', '0-day'],
    riskLevel: 'restricted',
    usageNote: NO_EVASION_USAGE_NOTE,
  },

  // 6.3 Algospeak
  {
    slug: slugifyTerm('unalive'),
    term: 'unalive',
    shortDefinition:
      'Euphemism that may refer to death or self-harm in moderation-sensitive contexts.',
    category: 'algospeak-self-harm',
    tags: ['algospeak', 'self-harm'],
    riskLevel: 'sensitive',
    safetyNote: SELF_HARM_SAFETY_NOTE,
  },
  {
    slug: slugifyTerm('sewer slide'),
    term: 'sewer slide',
    shortDefinition: 'Coded phrase that can reflect suicide references.',
    category: 'algospeak-self-harm',
    tags: ['algospeak', 'self-harm', 'euphemism'],
    variants: ['sewerslide'],
    riskLevel: 'sensitive',
    safetyNote: SELF_HARM_SAFETY_NOTE,
  },
  {
    slug: slugifyTerm('grape'),
    term: 'grape',
    shortDefinition:
      'In some contexts can reflect a euphemism for sexual assault discussion.',
    category: 'algospeak-sexual-content',
    tags: ['algospeak', 'assault-euphemism'],
    riskLevel: 'sensitive',
    safetyNote: SEXUAL_EUPHEMISM_SAFETY_NOTE,
    usageNote: 'Interpret by context because literal fruit usage is common.',
  },
  {
    slug: slugifyTerm('corn'),
    term: 'corn',
    shortDefinition:
      'Can reflect a euphemistic replacement for pornographic-content references.',
    category: 'algospeak-sexual-content',
    tags: ['algospeak', 'sexual-content'],
    riskLevel: 'contextual',
    safetyNote: SENSITIVE_CONTENT_SAFETY_NOTE,
  },
  {
    slug: slugifyTerm('spicy content'),
    term: 'spicy content',
    shortDefinition:
      'Broad euphemism that may refer to adult, explicit, or otherwise edgy material.',
    category: 'algospeak-sexual-content',
    tags: ['algospeak', 'content-label'],
    riskLevel: 'contextual',
    safetyNote: SENSITIVE_CONTENT_SAFETY_NOTE,
  },
  {
    slug: slugifyTerm('accountant'),
    term: 'accountant',
    shortDefinition:
      'In creator contexts can reflect coded reference to taboo or monetization-sensitive work.',
    category: 'algospeak-platform-euphemisms',
    tags: ['algospeak', 'creator-economy'],
    riskLevel: 'contextual',
    usageNote: 'Meaning varies by platform community and may refer to non-literal roles.',
  },
  {
    slug: slugifyTerm('mascara'),
    term: 'mascara',
    shortDefinition:
      'Can appear as substitution language for moderation-sensitive body or beauty topics.',
    category: 'algospeak-sexual-content',
    tags: ['algospeak', 'substitution'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('leg booty'),
    term: 'leg booty',
    shortDefinition:
      'Euphemistic phrase that can reflect body-part references in filtered contexts.',
    category: 'algospeak-sexual-content',
    tags: ['algospeak', 'body-euphemism'],
    riskLevel: 'contextual',
    safetyNote: SENSITIVE_CONTENT_SAFETY_NOTE,
  },
  {
    slug: slugifyTerm('camping'),
    term: 'camping',
    shortDefinition:
      'May appear as context-dependent coded language to avoid moderation triggers.',
    category: 'algospeak-platform-euphemisms',
    tags: ['algospeak', 'contextual-code'],
    riskLevel: 'contextual',
    usageNote: 'Interpret by surrounding conversation since literal outdoor use is common.',
  },
  {
    slug: slugifyTerm('nip nops'),
    term: 'nip nops',
    shortDefinition:
      'Playful substitution that can reflect body-related references in filtered spaces.',
    category: 'algospeak-sexual-content',
    tags: ['algospeak', 'body-euphemism'],
    riskLevel: 'contextual',
    safetyNote: SENSITIVE_CONTENT_SAFETY_NOTE,
  },
  {
    slug: slugifyTerm('segz'),
    term: 'segz',
    shortDefinition: 'Stylized replacement that may refer to sex in moderated spaces.',
    category: 'algospeak-sexual-content',
    tags: ['algospeak', 'sexual-content'],
    variants: ['segs'],
    riskLevel: 'sensitive',
    safetyNote: SEXUAL_EUPHEMISM_SAFETY_NOTE,
  },
  {
    slug: slugifyTerm('seggs'),
    term: 'seggs',
    shortDefinition: 'Common algospeak replacement that may refer to sex.',
    category: 'algospeak-sexual-content',
    tags: ['algospeak', 'sexual-content'],
    variants: ['segz'],
    riskLevel: 'sensitive',
    safetyNote: SEXUAL_EUPHEMISM_SAFETY_NOTE,
  },
  {
    slug: slugifyTerm('le dollar bean'),
    term: 'le dollar bean',
    shortDefinition:
      'Niche euphemistic phrase that can reflect monetization or taboo-topic substitution.',
    category: 'algospeak-sexual-content',
    tags: ['algospeak', 'euphemism'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('the clock app'),
    term: 'the clock app',
    shortDefinition: 'Indirect platform reference often used to indicate TikTok.',
    category: 'algospeak-platform-euphemisms',
    tags: ['platform-euphemism'],
    platformContext: ['tiktok', 'cross-platform'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('orange app'),
    term: 'orange app',
    shortDefinition: 'Indirect platform reference that may refer to Reddit.',
    category: 'algospeak-platform-euphemisms',
    tags: ['platform-euphemism'],
    platformContext: ['reddit', 'cross-platform'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('blue app'),
    term: 'blue app',
    shortDefinition:
      'Indirect platform reference that can reflect multiple social platforms by context.',
    category: 'algospeak-platform-euphemisms',
    tags: ['platform-euphemism'],
    platformContext: ['facebook', 'bluesky', 'cross-platform'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('bird app'),
    term: 'bird app',
    shortDefinition: 'Indirect platform reference often appears as older slang for Twitter/X.',
    category: 'algospeak-platform-euphemisms',
    tags: ['platform-euphemism'],
    platformContext: ['twitter', 'x'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('book of faces'),
    term: 'book of faces',
    shortDefinition: 'Playful indirect reference to Facebook.',
    category: 'algospeak-platform-euphemisms',
    tags: ['platform-euphemism'],
    platformContext: ['facebook'],
    riskLevel: 'low',
  },

  // 6.4 Content warning
  {
    slug: slugifyTerm('CW'),
    term: 'CW',
    displayTerm: 'CW',
    shortDefinition: 'Abbreviation for content warning used before potentially distressing topics.',
    category: 'content-warnings-and-safety-tags',
    tags: ['warning-tag', 'abbreviation'],
    normalizedTerm: 'content warning',
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('TW'),
    term: 'TW',
    displayTerm: 'TW',
    shortDefinition: 'Abbreviation for trigger warning used to flag potentially activating content.',
    category: 'content-warnings-and-safety-tags',
    tags: ['warning-tag', 'abbreviation'],
    normalizedTerm: 'trigger warning',
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('NSFW'),
    term: 'NSFW',
    displayTerm: 'NSFW',
    shortDefinition:
      'Audience label meaning not safe for work due to explicit or sensitive material.',
    category: 'content-warnings-and-safety-tags',
    tags: ['audience-label', 'abbreviation'],
    normalizedTerm: 'not safe for work',
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('SFW'),
    term: 'SFW',
    displayTerm: 'SFW',
    shortDefinition: 'Audience label indicating generally safe-for-work content.',
    category: 'content-warnings-and-safety-tags',
    tags: ['audience-label', 'abbreviation'],
    normalizedTerm: 'safe for work',
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('IRL'),
    term: 'IRL',
    displayTerm: 'IRL',
    shortDefinition: 'Abbreviation meaning in real life, contrasting online interaction.',
    category: 'content-warnings-and-safety-tags',
    tags: ['abbreviation', 'context-marker'],
    normalizedTerm: 'in real life',
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('IYKYK'),
    term: 'IYKYK',
    displayTerm: 'IYKYK',
    shortDefinition: 'Abbreviation signaling insider context: "if you know, you know."',
    category: 'content-warnings-and-safety-tags',
    tags: ['abbreviation', 'insider-signal'],
    normalizedTerm: 'if you know you know',
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('DM'),
    term: 'DM',
    displayTerm: 'DM',
    shortDefinition: 'Abbreviation for direct message in private one-to-one conversation.',
    category: 'social-graph-and-boundary-signals',
    tags: ['abbreviation', 'social-graph'],
    normalizedTerm: 'direct message',
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('DNI'),
    term: 'DNI',
    displayTerm: 'DNI',
    shortDefinition:
      'Boundary signal meaning "do not interact" for specific users or audiences.',
    category: 'social-graph-and-boundary-signals',
    tags: ['boundary-setting', 'abbreviation'],
    normalizedTerm: 'do not interact',
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('BYF'),
    term: 'BYF',
    displayTerm: 'BYF',
    shortDefinition: 'Profile preface meaning "before you follow" to set social expectations.',
    category: 'social-graph-and-boundary-signals',
    tags: ['boundary-setting', 'abbreviation'],
    normalizedTerm: 'before you follow',
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('OOMF'),
    term: 'OOMF',
    displayTerm: 'OOMF',
    shortDefinition:
      'Abbreviation meaning "one of my followers/friends," often used indirectly.',
    category: 'social-graph-and-boundary-signals',
    tags: ['abbreviation', 'indirect-reference'],
    normalizedTerm: 'one of my followers',
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('mutuals'),
    term: 'mutuals',
    shortDefinition:
      'May refer to users who follow each other and share social-graph connection.',
    category: 'social-graph-and-boundary-signals',
    tags: ['social-graph', 'relationship'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('ratio'),
    term: 'ratio',
    shortDefinition:
      'Can reflect public disagreement when replies or quote reactions outweigh likes.',
    category: 'social-graph-and-boundary-signals',
    tags: ['engagement-metric', 'platform-dynamics'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('touch grass'),
    term: 'touch grass',
    shortDefinition:
      'Phrase suggesting someone step away from online conflict and reconnect offline.',
    category: 'social-graph-and-boundary-signals',
    tags: ['social-commentary', 'dismissive-slang'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('main character energy'),
    term: 'main character energy',
    shortDefinition:
      'Can reflect performative self-centering, confidence, or attention-seeking framing.',
    category: 'social-graph-and-boundary-signals',
    tags: ['identity-slang', 'social-commentary'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('parasocial'),
    term: 'parasocial',
    shortDefinition:
      'Describes one-sided audience attachment dynamics toward creators or public figures.',
    category: 'social-graph-and-boundary-signals',
    tags: ['relationship-dynamics', 'creator-culture'],
    riskLevel: 'contextual',
  },

  // 6.5 Moderation
  {
    slug: slugifyTerm('shadowban'),
    term: 'shadowban',
    shortDefinition:
      'May refer to reduced visibility without clear user-facing enforcement notice.',
    category: 'moderation-and-enforcement',
    tags: ['moderation-outcome', 'visibility'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('soft block'),
    term: 'soft block',
    shortDefinition:
      'Partial boundary action that can remove follower links without full permanent block.',
    category: 'moderation-and-enforcement',
    tags: ['boundary-action', 'platform-control'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('hard block'),
    term: 'hard block',
    shortDefinition: 'Direct account-level block action that fully restricts interaction.',
    category: 'moderation-and-enforcement',
    tags: ['boundary-action', 'platform-control'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('rate limit'),
    term: 'rate limit',
    shortDefinition: 'Usage control that can cap posting, requests, or interaction frequency.',
    category: 'moderation-and-enforcement',
    tags: ['platform-control', 'throttling'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('deboost'),
    term: 'deboost',
    shortDefinition:
      'Can refer to algorithmic downranking that lowers distribution reach.',
    category: 'moderation-and-enforcement',
    tags: ['visibility', 'ranking'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('demonetized'),
    term: 'demonetized',
    shortDefinition:
      'Creator-economy penalty where content can lose ad or monetization eligibility.',
    category: 'moderation-and-enforcement',
    tags: ['creator-economy', 'penalty'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('flagged'),
    term: 'flagged',
    shortDefinition: 'Indicates content may have been reported or marked for review.',
    category: 'moderation-and-enforcement',
    tags: ['reporting', 'review-state'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('community guidelines'),
    term: 'community guidelines',
    shortDefinition: 'Policy framework defining acceptable behavior and content boundaries.',
    category: 'moderation-and-enforcement',
    tags: ['policy', 'governance'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('appeal'),
    term: 'appeal',
    shortDefinition:
      'Formal request process to challenge moderation decisions or penalties.',
    category: 'moderation-and-enforcement',
    tags: ['policy-process'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('content strike'),
    term: 'content strike',
    shortDefinition:
      'Recorded enforcement action that can accumulate toward account restrictions.',
    category: 'moderation-and-enforcement',
    tags: ['policy-penalty'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('restricted reach'),
    term: 'restricted reach',
    shortDefinition:
      'Visibility state where distribution can be intentionally narrowed by platform systems.',
    category: 'moderation-and-enforcement',
    tags: ['visibility', 'distribution'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('limited visibility'),
    term: 'limited visibility',
    shortDefinition:
      'General phrase describing constrained discoverability in feeds or search.',
    category: 'moderation-and-enforcement',
    tags: ['visibility', 'distribution'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('algorithmic suppression'),
    term: 'algorithmic suppression',
    shortDefinition:
      'Claim or perception that ranking systems can down-prioritize specific content.',
    category: 'moderation-and-enforcement',
    tags: ['ranking', 'distribution'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('brand safety'),
    term: 'brand safety',
    shortDefinition:
      'Advertising and moderation frame focused on reducing adjacency to risky content.',
    category: 'moderation-and-enforcement',
    tags: ['advertising', 'policy'],
    riskLevel: 'low',
  },

  // 6.6 Memetic
  {
    slug: slugifyTerm('smol'),
    term: 'smol',
    shortDefinition: 'Cute-tone variation of "small" often appears as affectionate slang.',
    category: 'memetic-tone-markers',
    tags: ['meme-slang', 'tone'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('heck'),
    term: 'heck',
    shortDefinition:
      'Softened exclamation that can reflect playful emphasis without stronger profanity.',
    category: 'memetic-tone-markers',
    tags: ['meme-slang', 'softened-language'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('frens'),
    term: 'frens',
    shortDefinition:
      'Informal meme spelling of "friends" that can reflect in-group tone signaling.',
    category: 'memetic-tone-markers',
    tags: ['meme-slang', 'ingroup-language'],
    variants: ['frenship'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('gorl'),
    term: 'gorl',
    shortDefinition:
      'Intentional stylized spelling of "girl" often appears in fandom or meme discourse.',
    category: 'memetic-tone-markers',
    tags: ['meme-slang', 'stylized-spelling'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('boi'),
    term: 'boi',
    shortDefinition: 'Stylized variant of "boy" used in meme and reaction contexts.',
    category: 'memetic-tone-markers',
    tags: ['meme-slang', 'stylized-spelling'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('chonky'),
    term: 'chonky',
    shortDefinition:
      'Affectionate descriptor for plump pets or objects in cute meme language.',
    category: 'animal-meme-slang',
    tags: ['animal-meme', 'cute-slang'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('doggo'),
    term: 'doggo',
    shortDefinition: 'Affectionate meme term for dog used in pet-focused communities.',
    category: 'animal-meme-slang',
    tags: ['animal-meme', 'pet-slang'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('pupper'),
    term: 'pupper',
    shortDefinition:
      'Affectionate meme term for puppy or dog in playful internet speech.',
    category: 'animal-meme-slang',
    tags: ['animal-meme', 'pet-slang'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('birb'),
    term: 'birb',
    shortDefinition: 'Cute meme variant of "bird" often appears in pet and humor posts.',
    category: 'animal-meme-slang',
    tags: ['animal-meme', 'pet-slang'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('goblin mode'),
    term: 'goblin mode',
    shortDefinition:
      'Phrase for unapologetically messy, low-filter behavior in self-descriptive humor.',
    category: 'memetic-tone-markers',
    tags: ['meme-slang', 'self-description'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('yeet'),
    term: 'yeet',
    shortDefinition:
      'Exclamation or verb for throwing with force, often appears as high-energy meme slang.',
    category: 'memetic-tone-markers',
    tags: ['meme-slang', 'reaction'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('sus'),
    term: 'sus',
    shortDefinition:
      'Short form of suspicious, often appears as accusation or doubt in meme talk.',
    category: 'memetic-tone-markers',
    tags: ['meme-slang', 'abbreviation'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('rizz'),
    term: 'rizz',
    shortDefinition: 'Slang that may refer to charisma or flirtation skill.',
    category: 'memetic-tone-markers',
    tags: ['meme-slang', 'social-slang'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('delulu'),
    term: 'delulu',
    shortDefinition:
      'Playful slang for delusional framing, often appears as self-aware exaggeration.',
    category: 'memetic-tone-markers',
    tags: ['meme-slang', 'self-commentary'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('unalived'),
    term: 'unalived',
    shortDefinition:
      'Past-tense variant of "unalive" that can reflect self-harm or death euphemism.',
    category: 'memetic-tone-markers',
    tags: ['algospeak', 'self-harm', 'meme-slang'],
    variants: ['unalive'],
    riskLevel: 'sensitive',
    safetyNote: SELF_HARM_SAFETY_NOTE,
  },

  // 6.7 Typography
  {
    slug: slugifyTerm('goth text'),
    term: 'goth text',
    shortDefinition:
      'Decorative blackletter-style text that can reflect dark or dramatic aesthetics.',
    category: 'typography-stylization',
    tags: ['text-style', 'aesthetic'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('fullwidth text'),
    term: 'fullwidth text',
    shortDefinition:
      'Unicode style using widened character forms often appears as visual emphasis.',
    category: 'typography-stylization',
    tags: ['text-style', 'unicode'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('zalgo'),
    term: 'zalgo',
    shortDefinition:
      'Combining-mark heavy text effect that can reduce readability and parsing reliability.',
    category: 'typography-obfuscation-signals',
    tags: ['unicode', 'readability'],
    riskLevel: 'contextual',
    safetyNote:
      'Can impact accessibility and moderation readability. Do not provide bypass tactics.',
  },
  {
    slug: slugifyTerm('small caps'),
    term: 'small caps',
    shortDefinition:
      'Stylistic text form using capital-like glyphs for tonal emphasis or branding.',
    category: 'typography-stylization',
    tags: ['text-style', 'aesthetic'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('vaporwave text'),
    term: 'vaporwave text',
    shortDefinition:
      'Aesthetic fullwidth or spaced text style associated with vaporwave design culture.',
    category: 'typography-stylization',
    tags: ['text-style', 'aesthetic', 'vaporwave'],
    riskLevel: 'low',
  },
  {
    slug: slugifyTerm('emoji substitution'),
    term: 'emoji substitution',
    shortDefinition:
      'Replacing words with emojis, which can reflect playful tone or light masking.',
    category: 'typography-stylization',
    tags: ['emoji', 'substitution'],
    riskLevel: 'contextual',
  },
  {
    slug: slugifyTerm('asterisk censoring'),
    term: 'asterisk censoring',
    shortDefinition: 'Masking letters with asterisks to soften or partially obscure words.',
    category: 'typography-obfuscation-signals',
    tags: ['masking', 'censoring'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('slash censoring'),
    term: 'slash censoring',
    shortDefinition:
      'Using slashes to break sensitive words, often appears as ad-hoc censor style.',
    category: 'typography-obfuscation-signals',
    tags: ['masking', 'censoring'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('dot censoring'),
    term: 'dot censoring',
    shortDefinition:
      'Separating letters with dots to reduce direct keyword matching visibility.',
    category: 'typography-obfuscation-signals',
    tags: ['masking', 'censoring'],
    riskLevel: 'contextual',
    usageNote: NO_EVASION_USAGE_NOTE,
  },
  {
    slug: slugifyTerm('zero-width characters'),
    term: 'zero-width characters',
    shortDefinition:
      'Invisible Unicode code points that can affect readability and moderation parsing.',
    category: 'typography-obfuscation-signals',
    tags: ['unicode', 'readability', 'moderation-impact'],
    riskLevel: 'sensitive',
    safetyNote:
      'Document impact on readability and moderation only. Do not describe bypass usage.',
  },
];
