import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

// Define the interface for the report data matching the form schema
export interface ReportData {
    age_10_14?: string;
    age_15_19?: string;
    age_20_24?: string;
    age_25_plus?: string;

    statut_mariee?: string;
    statut_celibataire?: string;

    enfants_0?: string;
    enfants_1_3?: string;
    enfants_4_plus?: string;

    instruction_aucun?: string;
    instruction_primaire?: string;
    instruction_secondaire?: string;
    instruction_universitaire?: string;

    profession_oui?: string;
    profession_non?: string;

    motif_ga?: string;
    motif_rp?: string;
    motif_hgie?: string;
    motif_infection?: string;
    motif_autres?: string;

    pec_med?: string;
    pec_amiu?: string;
    pec_referee?: string;

    papf?: string;

    validatedBy: string;
    validationDate: string;
}

export const generateExcelReport = async (data: ReportData, userLocality: string) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Rapport SAA', {
        pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 1, margins: { left: 0.25, right: 0.25, top: 0.75, bottom: 0.75, header: 0.3, footer: 0.3 } },
    });

    // Basic Setup
    worksheet.views = [
        { showGridLines: false, zoomScale: 90 }
    ];

    // Set default column widths (narrower to fit landscape form)
    // Columns 1 to 24
    for (let i = 1; i <= 25; i++) {
        worksheet.getColumn(i).width = 11;
    }
    worksheet.getColumn(1).width = 4; // A (spacer)

    // --- Header Section ---
    worksheet.mergeCells('B3:X3');
    const titleCell = worksheet.getCell('B3');
    titleCell.value = 'ASSOCIATION NATIONALE DES SAGES-FEMMES DE MADAGASCAR';
    titleCell.font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FFFF00FF' } }; // Magenta color
    titleCell.alignment = { horizontal: 'center' };

    worksheet.mergeCells('B5:H5');
    const validatorCell = worksheet.getCell('B5');
    validatorCell.value = `SAGE-FEMME: ${data.validatedBy.toUpperCase()}`;
    validatorCell.font = { underline: true, bold: true };

    worksheet.mergeCells('B7:H7');
    const localityCell = worksheet.getCell('B7');
    localityCell.value = `LOCALITE: ${userLocality}`;
    localityCell.font = { underline: true, bold: true };

    // Parse Date
    const dateObj = new Date(data.validationDate);
    const months = ['JANVIER', 'FEVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOUT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DECEMBRE'];
    let monthStr = '........';
    let yearStr = '........';
    if (!isNaN(dateObj.getTime())) {
        monthStr = months[dateObj.getMonth()];
        yearStr = dateObj.getFullYear().toString();
    }

    worksheet.mergeCells('B9:X9');
    const subTitleCell = worksheet.getCell('B9');
    subTitleCell.value = `RAPPORT D'ACTIVITES EN SAA MOIS DE........ ${monthStr} ${yearStr}.........................`;
    subTitleCell.font = { name: 'Calibri', size: 12, bold: true };
    subTitleCell.alignment = { horizontal: 'center' };

    // --- Table Construction ---
    const borderStyle = { style: 'thin', color: { argb: 'FF000000' } } as ExcelJS.Border;
    const fullBorder = { top: borderStyle, left: borderStyle, bottom: borderStyle, right: borderStyle };
    const centerAlign = { horizontal: 'center', vertical: 'middle', wrapText: true } as Partial<ExcelJS.Alignment>;

    // --- Table Headers Grouping (Row 11) ---
    const headerGroups = [
        { start: 'B', end: 'E', title: "Groupes d'âge (Années)" },
        { start: 'F', end: 'G', title: 'Etat civil' },
        { start: 'H', end: 'J', title: 'Parité' },
        { start: 'K', end: 'N', title: "Niveau d\'instruction" },
        { start: 'O', end: 'P', title: "Profession rémunérée" },
        { start: 'Q', end: 'U', title: 'Motifs de consultation' },
        { start: 'V', end: 'X', title: 'Type de PEC' },
        { start: 'Y', end: 'Y', title: 'Intégration' },
    ];

    for (const group of headerGroups) {
        if (group.start !== group.end) worksheet.mergeCells(`${group.start}11:${group.end}11`);
        const cell = worksheet.getCell(`${group.start}11`);
        cell.value = group.title;
        cell.font = { bold: true };
        cell.alignment = centerAlign;
        cell.border = fullBorder;

        // Apply borders to all merged cells
        if (group.start !== group.end) {
            const startCol = worksheet.getColumn(group.start).number;
            const endCol = worksheet.getColumn(group.end).number;
            for (let i = startCol; i <= endCol; i++) {
                worksheet.getCell(11, i).border = fullBorder;
            }
        }
    }

    // Row 12 Sub-headers
    const subHeaders = [
        '10-14', '15-19', '20-24', '25 et +', // Age B-E
        'Mariée', 'Célibat.', // Statut F-G
        '0 enf.', '1 à 3 enf.', '4+ enf.', // Parité H-J
        'Aucun', 'Prim.', 'Second.', 'Univ.', // Instruction K-N
        'Oui', 'Non', // Profession O-P
        'GA', 'RP', 'HGIE', 'Infect.', 'Autres', // Motifs Q-U
        'Méd', 'AMIU', 'Référée', // PEC V-X
        'PAPF' // Y
    ];

    let colIndex = 2; // Start B
    for (const sh of subHeaders) {
        const cell = worksheet.getCell(12, colIndex);
        cell.value = sh;
        cell.font = { bold: true, size: 10 };
        cell.alignment = centerAlign;
        cell.border = fullBorder;
        colIndex++;
    }

    // Row 13 - Data row
    const dataValues = [
        data.age_10_14, data.age_15_19, data.age_20_24, data.age_25_plus,
        data.statut_mariee, data.statut_celibataire,
        data.enfants_0, data.enfants_1_3, data.enfants_4_plus,
        data.instruction_aucun, data.instruction_primaire, data.instruction_secondaire, data.instruction_universitaire,
        data.profession_oui, data.profession_non,
        data.motif_ga, data.motif_rp, data.motif_hgie, data.motif_infection, data.motif_autres,
        data.pec_med, data.pec_amiu, data.pec_referee,
        data.papf
    ];

    colIndex = 2;
    const dataRow = worksheet.getRow(13);
    dataRow.height = 25;
    for (const val of dataValues) {
        const cell = dataRow.getCell(colIndex);
        cell.value = val ? String(val) : '';
        cell.alignment = centerAlign;
        cell.border = fullBorder;
        colIndex++;
    }

    // Row 14 - Empty padding (just to match exact layout borders look)
    const paddingRow = worksheet.getRow(14);
    colIndex = 2;
    for (let i = 0; i < subHeaders.length; i++) {
        const cell = paddingRow.getCell(colIndex);
        cell.border = fullBorder;
        colIndex++;
    }

    // --- Footer Section ---
    const footerRow = 17;
    worksheet.mergeCells(`Q${footerRow}:X${footerRow}`);
    const signatureTextCell = worksheet.getCell(`Q${footerRow}`);

    // Format long date string "12 Août 2025"
    let formattedDate = '..................';
    if (!isNaN(dateObj.getTime())) {
        formattedDate = `${dateObj.getDate()} ${monthStr.charAt(0).toUpperCase() + monthStr.slice(1).toLowerCase()} ${dateObj.getFullYear()}`;
    }

    signatureTextCell.value = `Fait a ........ ${userLocality}.......................... le ........ ${formattedDate}................`;
    signatureTextCell.alignment = { horizontal: 'right' };

    worksheet.mergeCells(`V${footerRow + 2}:X${footerRow + 2}`);
    const signatureLblCell = worksheet.getCell(`V${footerRow + 2}`);
    signatureLblCell.value = 'Signature';
    signatureLblCell.alignment = { horizontal: 'center' };

    worksheet.mergeCells(`U${footerRow + 6}:Y${footerRow + 6}`);
    const signatureNameCell = worksheet.getCell(`U${footerRow + 6}`);
    signatureNameCell.value = data.validatedBy;
    signatureNameCell.alignment = { horizontal: 'center' };

    // Remarques Section
    const remarquesRow = footerRow + 2;
    worksheet.getCell(`B${remarquesRow}`).value = 'Remarques:';
    worksheet.getCell(`B${remarquesRow}`).font = { underline: true, bold: true };
    worksheet.getCell(`C${remarquesRow}`).value = 'GA: grossesse arrêtée.';
    worksheet.getCell(`C${remarquesRow + 1}`).value = 'RP: rétention placentaire';
    worksheet.getCell(`C${remarquesRow + 2}`).value = 'HGIE: hémorragie';
    worksheet.getCell(`C${remarquesRow + 3}`).value = 'Med: par méthode médicamenteuse';
    worksheet.getCell(`C${remarquesRow + 4}`).value = 'PAPF: PF après avortement';

    // Make the entire sheet background white to mimic paper
    for (let i = 1; i <= 30; i++) {
        const row = worksheet.getRow(i);
        for (let c = 1; c <= 26; c++) {
            if (!row.getCell(c).fill) {
                row.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
            }
        }
    }

    // Export File
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `Rapport_SAA_${monthStr}_${yearStr}.xlsx`);
    return blob;
};
