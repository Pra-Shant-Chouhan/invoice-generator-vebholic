import type { Company } from './types'

export const EMPTY_COMPANY: Company = {
  name: '',
  address: '',
  phone: '',
  email: '',
  gstin: '',
  logo: '',
  signature: '',
}

/** Contact lines shown under the company name. Empty ones are left out. */
export function companyLines(company: Company): string[] {
  return [
    ...company.address.split('\n'),
    company.phone,
    company.email,
    company.gstin && `GSTIN: ${company.gstin}`,
  ].filter((line) => line.trim() !== '')
}
