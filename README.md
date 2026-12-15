# Invoice Generator

A small invoicing app built with React and TypeScript. Create invoices with several line items, edit them directly in the grid, and download them as PDFs.

<!-- Live demo: add the Vercel link here after deploying -->

## Features

- **Linked line item fields:** each item has 7 editable fields (Qty, Price, Disc %, Discount, Tax %, Tax, Total). Change any one and the fields that depend on it update.
- **Inline editing:** edit an invoice and its items directly in the grid, then save or cancel.
- **Validation:** price and tax are required, percentages can't exceed 100, and invoice numbers must be unique.
- **View and download:** open an invoice in a dialog, or save it as a PDF.
- **Company details:** add your logo, address, GSTIN and signature once, and they appear on every invoice and PDF.
- **Indian dates:** dates are shown as `31-Jan-2026`; you can type them or use the calendar.
- **Saved in the browser:** invoices and company details are kept in `localStorage`, so they survive a refresh.

## Run it locally

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/Pra-Shant-Chouhan/invoice-generator-vebholic.git
cd invoice-generator-vebholic
npm install
npm run dev
```

Then open the URL that Vite prints, usually http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npx vitest run` | Run the unit tests |

## Formulas

For each line item:

```
Subtotal = Qty * Price
Discount = Subtotal * Disc% / 100
Taxable  = Subtotal - Discount
Tax      = Taxable * Tax% / 100
Total    = Taxable + Tax
```

The calculation also works backwards from Discount, Tax or Total:

| You change | What is recalculated |
|---|---|
| Qty, Price, Disc % or Tax % | Discount, Tax, Total |
| Discount | Disc % = Discount / Subtotal * 100, then Tax and Total |
| Tax | Tax % = Tax / Taxable * 100, then Total |
| Total | Price = Total / (Qty * (1 - Disc%/100) * (1 + Tax%/100)), then Discount and Tax |

If a formula would divide by 0, the field keeps its previous value. Numbers are stored unrounded and rounded only for display.

## Design

**Only two `useState`.** Both are in `App.tsx`:

- `invoices`: the saved invoices
- `editing`: a draft copy of the invoice being edited, or `null`

The new invoice form keeps its values in react-hook-form. Totals are calculated during render, so they can't get out of step with the items.

**No `useEffect` for calculations.** Every field depends on the others, so an effect that watches them would react to its own updates and couldn't tell which field the user changed. Instead, each input's `onChange` calls a pure function, `recalcItem(item, changedField)`, which returns the updated item. The form and the inline editor share it.

**Saving without an effect.** Adding, editing and deleting all go through one function that updates the state and writes to `localStorage`. Saved data is validated when it loads, and damaged invoices are skipped.

## Project structure

```
src/
  App.tsx                    the two useState, and saving
  components/
    company/                 company settings, logo and signature
    invoice-form/            new invoice form
    invoice-grid/            grid, inline editing, view dialog, download
    ui/                      shadcn/ui components
  lib/
    recalc.ts                line item and total calculations
    schema.ts                zod validation
    storage.ts               localStorage load and save
    pdf.ts                   PDF generation
    image.ts                 shrinks uploaded images
    format.ts                number, currency and date formatting
```

The logic in `src/lib` is covered by unit tests.

## Built with

React, TypeScript, Vite, Tailwind CSS, shadcn/ui, react-hook-form, zod, jsPDF and Vitest.

## Known limits

- Invoices are stored only in the browser they were created in.
- Company details aren't stored per invoice, so changing them also changes older invoices.
- 0% tax isn't accepted, because an empty number field counts as 0.
- PDFs show `INR` instead of `₹`, and only support Latin characters.
