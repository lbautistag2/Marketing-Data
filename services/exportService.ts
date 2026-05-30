
import { ImputedDataPoint, Channel } from '../types';

export const downloadProcessedCSV = (data: ImputedDataPoint[]) => {
  const headers = [
    'Ano',
    'Mes',
    'TV REG Y LOCAL',
    'TV NACIONAL',
    'RADIO',
    'REVISTAS',
    'PUB EXTERIOR',
    'PERIODICOS',
    'TOTAL_INVERSION',
    'ES_IMPUTADO_EXTERIOR',
    'ES_IMPUTADO_PERIODICOS'
  ];

  const rows = data.map(d => [
    d.year,
    d.month,
    d[Channel.TV_REG_LOCAL],
    d[Channel.TV_NACIONAL],
    d[Channel.RADIO],
    d[Channel.REVISTAS],
    d[Channel.PUB_EXTERIOR],
    d[Channel.PERIODICOS],
    d.totalInvestment,
    d.isImputed_PUB_EXT ? 'SI' : 'NO',
    d.isImputed_PER ? 'SI' : 'NO'
  ]);

  const csvContent = [
    headers.join(';'),
    ...rows.map(row => row.join(';'))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `AdMarket_Colombia_Procesado_${new Date().getFullYear()}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
