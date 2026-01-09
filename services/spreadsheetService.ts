
import { HealthRecord, DayOfWeek } from "../types";

const DEFAULT_SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRyFlsBk5CNeykAQKmatlr4t_iWO0ShsplUo4GqNcrH7WOlTffwjdrgDc1Od_xNqrc2C1R52BmtV453/pub?output=csv";
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbystCavD5uTrP29lKjUEnqSmyKcRQUFariiodbOruRJb2phqty_WFxhiZ2hVY9THc4l/exec"; 

export const hasScriptUrl = () => !!SCRIPT_URL;

/**
 * 데이터를 스프레드시트로 전송하여 저장
 */
export async function saveHealthRecord(record: HealthRecord): Promise<void> {
  if (!SCRIPT_URL) {
    console.warn("SCRIPT_URL 미설정");
    return;
  }

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(record),
    });

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const result = await response.json();
    if (result.result !== "success") throw new Error(result.error || "저장 실패");
  } catch (error) {
    console.error("Spreadsheet save error:", error);
    throw error;
  }
}

/**
 * 날짜 파싱 헬퍼
 */
function parseUniversalDate(dateVal: any): Date {
  if (!dateVal) return new Date();
  
  // Apps Script에서 온 날짜 객체 또는 문자열 처리
  const date = new Date(dateVal);
  if (!isNaN(date.getTime())) return date;
  
  // 한국어 포함 문자열 처리 ("2024. 1. 9 오전 7:02:33")
  if (typeof dateVal === 'string') {
    let normalized = dateVal.replace(/\. /g, '-').replace(/\./g, '-');
    const isPM = normalized.includes('오후');
    const isAM = normalized.includes('오전');
    normalized = normalized.replace('오전', '').replace('오후', '').trim();
    const d = new Date(normalized);
    if (!isNaN(d.getTime())) {
      if (isPM && d.getHours() < 12) d.setHours(d.getHours() + 12);
      if (isAM && d.getHours() === 12) d.setHours(0);
      return d;
    }
  }
  
  return new Date();
}

/**
 * 데이터 행의 내용을 바탕으로 고유한 ID 생성
 */
function generateStableIdFromObj(item: any): string {
    // 타임스탬프와 이름, 혈당을 조합하여 고유성 확보
    const content = `${item.timestamp || ''}|${item.name || ''}|${item.bloodSugar || ''}|${item.exercise || ''}|${item.weight || ''}`;
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
        const char = content.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0; 
    }
    return `sheet-${Math.abs(hash)}`;
}

/**
 * 실시간 데이터 가져오기
 */
export async function fetchSpreadsheetData(): Promise<HealthRecord[]> {
  try {
    // 1. Apps Script API 시도 (실시간)
    const apiUrl = `${SCRIPT_URL}${SCRIPT_URL.includes('?') ? '&' : '?'}action=read&t=${Date.now()}`;
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
        console.warn("Apps Script API response not OK, trying CSV fallback...");
        return await fetchCSVFallback();
    }
    
    const jsonData = await response.json();
    if (!Array.isArray(jsonData)) {
        console.warn("API did not return an array, checking structure...");
        return [];
    }
    
    const days: DayOfWeek[] = ['일', '월', '화', '수', '목', '금', '토'];
    
    return jsonData.map((item: any) => {
      const parsedDate = parseUniversalDate(item.timestamp);
      return {
        id: generateStableIdFromObj(item),
        userName: (item.name || item.userName || "알 수 없음").toString(),
        day: days[parsedDate.getDay()] as DayOfWeek,
        weight: parseFloat(item.weight || item.Weight || 0),
        bloodSugar: parseFloat(item.bloodSugar || item.BloodSugar || 0),
        exerciseMinutes: parseFloat(item.exercise || item.Exercise || item.exerciseMinutes || 0),
        date: parsedDate.toISOString()
      };
    }).filter((r: HealthRecord) => r.userName !== "알 수 없음");
    
  } catch (error) {
    console.error("Spreadsheet fetch error (API):", error);
    // API 실패 시 CSV로 폴백 시도
    return await fetchCSVFallback();
  }
}

/**
 * API 실패 시 웹 게시 CSV를 통한 백업 조회
 */
async function fetchCSVFallback(): Promise<HealthRecord[]> {
    try {
        const response = await fetch(`${DEFAULT_SHEET_URL}&t=${Date.now()}`);
        if (!response.ok) return [];
        
        const csvText = await response.text();
        const rows = csvText.split('\n').map(row => 
            row.split(',').map(cell => cell.replace(/^"(.*)"$/, '$1').trim())
        );
        
        const dataRows = rows.slice(1);
        const days: DayOfWeek[] = ['일', '월', '화', '수', '목', '금', '토'];
        
        return dataRows.filter(row => row.length >= 5 && row[0] !== "").map((row) => {
            const parsedDate = parseUniversalDate(row[0]);
            const item = { timestamp: row[0], name: row[1], weight: row[2], bloodSugar: row[3], exercise: row[4] };
            return {
                id: generateStableIdFromObj(item),
                userName: row[1] || "알 수 없음",
                day: days[parsedDate.getDay()] as DayOfWeek,
                weight: parseFloat(row[2]) || 0,
                bloodSugar: parseFloat(row[3]) || 0,
                exerciseMinutes: parseFloat(row[4]) || 0,
                date: parsedDate.toISOString()
            };
        });
    } catch (e) {
        console.error("CSV Fallback error:", e);
        return [];
    }
}
