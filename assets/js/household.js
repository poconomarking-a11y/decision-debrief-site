/** Household label used by the back-pay estimate. */
export function householdText(household = {}) {
  const parts = [];
  if (household.spouse) parts.push('spouse');
  const kids = Number(household.children) || 0;
  if (kids) parts.push(kids + (kids === 1 ? ' child' : ' children'));
  const school = Number(household.schoolChildren) || 0;
  if (school) parts.push(school + (school === 1 ? ' child over 18 in school' : ' children over 18 in school'));
  const parents = Number(household.parents) || 0;
  if (parents) parts.push(parents + (parents === 1 ? ' parent' : ' parents'));
  if (household.spouse && household.spouseAidAttendance) parts.push('spouse Aid and Attendance');
  return parts.length ? 'Veteran with ' + parts.join(', ') : 'Veteran alone';
}
