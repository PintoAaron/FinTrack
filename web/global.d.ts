/* eslint-disable @typescript-eslint/no-explicit-any */
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF
  }
}
