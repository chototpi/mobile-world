import type { Metadata } from 'next';
import SudokuPage from '@/components/pages/sudoku-page';

export const metadata: Metadata = { title: "Sudoku" };

export default function Page() {
  return <SudokuPage />;
}
