/** "Brightpath-Clinics-Proposal.pdf". Only plain letters and numbers, so it is safe in every email app. */
export function pdfFileName(company: string): string {
  const plain = company
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${plain ? `${plain}-` : ""}Proposal.pdf`;
}
