const PRIVATE_NOTE_MARKER = /(?:PRIVATE|CONFIDENTIAL|社内限定)\s*[:：]/iu

export function noteIsPrivate(note = '') {
  return PRIVATE_NOTE_MARKER.test(note)
}
