'use client';

import { useCallback, useState, useRef } from 'react';
import Papa from 'papaparse';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';

interface CsvUploadProps {
  onAddressesExtracted: (addresses: string[]) => void;
}

/**
 * CSV Upload Component with drag-and-drop functionality
 * Parses CSV files and extracts wallet addresses
 */
export function CsvUpload({ onAddressesExtracted }: CsvUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [addressCount, setAddressCount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parseCSV = useCallback((file: File) => {
    setError(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          // Look for 'address' column (case-insensitive)
          const headers = results.meta.fields || [];
          const addressColumn = headers.find(
            (header) => header.toLowerCase().trim() === 'address'
          );

          if (!addressColumn) {
            setError(
              `Expected column: 'address'. Found: ${headers.join(', ') || 'none'}`
            );
            return;
          }

          // Extract addresses
          const addresses = results.data
            .map((row: any) => row[addressColumn])
            .filter((addr: any) => addr && typeof addr === 'string' && addr.trim())
            .map((addr: string) => addr.trim());

          if (addresses.length === 0) {
            setError('No addresses found. Please upload valid CSV');
            return;
          }

          setFileName(file.name);
          setAddressCount(addresses.length);
          onAddressesExtracted(addresses);
        } catch (err) {
          setError('Failed to parse CSV. Please check file format.');
        }
      },
      error: () => {
        setError('Failed to read CSV file. Please try again.');
      },
    });
  }, [onAddressesExtracted]);

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith('.csv')) {
      setError('Please upload a CSV file');
      return;
    }

    parseCSV(file);
  }, [parseCSV]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleLoadSample = useCallback(async () => {
    try {
      const response = await fetch('/samples/sample-wallets.csv');
      const blob = await response.blob();
      const file = new File([blob], 'sample-wallets.csv', { type: 'text/csv' });
      handleFile(file);
    } catch (err) {
      setError('Failed to load sample data. Please try again.');
    }
  }, [handleFile]);

  const handleClear = useCallback(() => {
    setFileName(null);
    setAddressCount(0);
    setError(null);
  }, []);

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <Card>
      <CardContent className="p-6">
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          {!fileName ? (
            <>
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold mb-2">
                Drop CSV here or click to upload
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Expected format: address (one per line)
              </p>

              <div className="flex gap-3 justify-center">
                <Button type="button" onClick={handleUploadClick}>
                  Upload CSV
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileInput}
                  className="hidden"
                />

                <Button type="button" variant="outline" onClick={handleLoadSample}>
                  Try Sample Data
                </Button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-8 h-8 text-primary" />
                <div className="text-left">
                  <p className="font-medium">{fileName}</p>
                  <p className="text-sm text-green-600">
                    ✓ {addressCount} addresses found
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-700">{error}</div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
