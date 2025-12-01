import { OutputItem } from '../types';

/**
 * Parses raw tab-separated values from Excel into the target JSON format.
 */
export const parseExcelData = (input: string): OutputItem[] => {
  // Handle various newline formats (Windows/Unix)
  const lines = input.trim().split(/\r?\n/);
  const result: OutputItem[] = [];

  for (const line of lines) {
    // Skip empty lines
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    // Split by tab for Excel data
    const cols = trimmedLine.split('\t').map(c => c.trim());

    // Strategy: Find the column that contains the URL (starts with http)
    // Then map other columns relative to the URL column index.
    // Structure relative to URL (index i):
    // i + 0: URL (页面链接)
    // i + 1: Position Name (位置名称) - often empty or ignored
    // i + 2: Model Name (模块名称) -> firefly_model_name
    // i + 3: System Number (模块编号) -> firefly_system_number
    // i + 4: Title (埋点名称) -> $title
    // i + 5: Prod Type (产品类别) -> firefly_prod_type
    // i + 6: Prod Name (产品名称) -> firefly_prod_name
    // i + 7: Prod Code (产品代码) -> firefly_prod_code

    const urlIndex = cols.findIndex(c => c.startsWith('http://') || c.startsWith('https://'));

    // If no URL found, this might be a header row or invalid data
    if (urlIndex === -1) {
      continue;
    }

    try {
      const urlStr = cols[urlIndex];
      const urlObj = new URL(urlStr);
      
      // 1. Extract path for 'name'
      const name = urlObj.pathname;

      // 2. Extract query params, excluding 'appkey'
      const query: Record<string, string> = {};
      urlObj.searchParams.forEach((value, key) => {
        if(!['appkey', 'luckyType', 'actType'].includes(key)){
          query[key] = value;
        }
      });

      // Helper to safely get column value relative to URL
      const getCol = (offset: number) => {
        const val = cols[urlIndex + offset];
        return val ? val : '';
      };

      // 3. Map Data fields using relative offsets
      const data = {
        firefly_model_name: getCol(2),
        firefly_system_number: getCol(3),
        $title: getCol(4),
        firefly_prod_type: getCol(5),
        firefly_prod_name: getCol(6),
        firefly_prod_code: getCol(7),
      };

      result.push({
        name,
        data,
        query,
      });

    } catch (e) {
      console.warn(`Failed to parse line: ${line}`, e);
    }
  }

  return result;
};