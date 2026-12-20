export interface SearchSection {
  /** Heading the text belongs to; empty for content before the first heading. */
  heading: string
  /** Anchor id of that heading, so results can deep link. */
  anchor: string
  text: string
}

export interface SearchDoc {
  path: string
  title: string
  description: string
  date: string
  lang: string
  type: string
  sections: SearchSection[]
}

export interface SnippetSegment {
  text: string
  hit: boolean
}

export interface SearchHit {
  doc: SearchDoc
  score: number
  /** Best matching section, used for the deep link and the snippet. */
  section: SearchSection | null
  snippet: SnippetSegment[]
}
