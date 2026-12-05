import { IsInt, Max, Min } from 'class-validator';

const MONTHS_MESSAGE = 'Informe de 1 a 24 meses.';

export class AnpHistoryImportDto {
    /** Quantos meses de CSVs mensais importar. */
    @IsInt({ message: MONTHS_MESSAGE })
    @Min(1, { message: MONTHS_MESSAGE })
    @Max(24, { message: MONTHS_MESSAGE })
    months: number;
}
