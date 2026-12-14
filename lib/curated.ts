/** Only match unambiguous requests; more specific questions still use the generator. */
export function isHeartReferenceRequest(value: string): boolean {
  const query = value.trim().replace(/[.!?]+$/, "").toLowerCase();
  return /^(?:(?:show|draw|create|generate) (?:me )?)?(?:(?:a|the) )?(?:(?:detailed|labeled|labelled|anatomical|human) )*heart(?: (?:diagram|anatomy|cutaway|cross[- ]section))?$/.test(query)
    || /^(?:(?:show|draw|create|generate) (?:me )?)?(?:(?:a|the) )?(?:(?:detailed|labeled|labelled) )?(?:diagram|illustration|cutaway|cross[- ]section) of (?:the )?(?:human )?heart$/.test(query);
}
