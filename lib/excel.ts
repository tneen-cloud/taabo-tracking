import * as XLSX from 'xlsx';
import { TrackedPackage, Group } from '@/hooks/use-tracker';
import { format } from 'date-fns';

export function exportToExcel(packages: TrackedPackage[], groups: Group[], filename: string = 'taabo-tracking.xlsx') {
  const data = packages.map(pkg => ({
    'Tracking Number': pkg.trackingNumber,
    'Type': pkg.type,
    'Recipient': pkg.data?.RecipientName || 'N/A',
    'Status': pkg.data?.Status || 'N/A',
    'Weight (kg)': pkg.data?.weight || 0,
    'Quantity': pkg.data?.qty || 0,
    'Received Date': pkg.data?.ReceivedDate ? format(new Date(pkg.data.ReceivedDate), 'yyyy-MM-dd') : 'N/A',
    'ETA': pkg.data?.EAT ? format(new Date(pkg.data.EAT), 'yyyy-MM-dd') : 'N/A',
    'Flight/Voyage': pkg.data?.FlightNumber || 'N/A',
    'Sent From': pkg.data?.SentFrom || 'N/A',
    'Note': pkg.note || '',
    'Group': groups.find(g => g.id === pkg.groupId)?.name || 'General'
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Tracking Data');

  // Fix column widths
  const wscols = [
    { wch: 20 }, // Tracking Number
    { wch: 10 }, // Type
    { wch: 25 }, // Recipient
    { wch: 15 }, // Status
    { wch: 12 }, // Weight
    { wch: 10 }, // Qty
    { wch: 15 }, // Received Date
    { wch: 15 }, // ETA
    { wch: 15 }, // Flight
    { wch: 15 }, // Sent From
    { wch: 30 }, // Note
    { wch: 15 }  // Group
  ];
  worksheet['!cols'] = wscols;

  XLSX.writeFile(workbook, filename);
}
