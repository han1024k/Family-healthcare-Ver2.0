
function doGet(e) {
  // 조회 요청 처리: ?action=read 파라미터가 있으면 데이터 반환
  if (e && e.parameter && e.parameter.action === 'read') {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheets()[0];
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    // JSON 형태로 변환
    const jsonData = rows.map(row => {
      let obj = {};
      headers.forEach((header, i) => {
        obj[header] = row[i];
      });
      // 헤더 이름이 없을 경우를 대비한 순서 기반 매핑 (날짜, 이름, 체중, 혈당, 운동)
      return {
        timestamp: row[0],
        name: row[1],
        weight: row[2],
        bloodSugar: row[3],
        exercise: row[4]
      };
    });
    
    return ContentService.createTextOutput(JSON.stringify(jsonData))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // 기본 페이지 렌더링
  return HtmlService.createHtmlOutputFromFile('index')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setTitle('VitalTrack - AI Health Care')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * 데이터 추가 기능
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    const data = JSON.parse(e.postData.contents);
    
    const dateObj = new Date(data.date);
    const formattedDate = Utilities.formatDate(dateObj, "GMT+9", "yyyy-MM-dd HH:mm:ss");

    sheet.appendRow([
      formattedDate,
      data.userName,
      data.weight,
      data.bloodSugar,
      data.exerciseMinutes
    ]);

    return ContentService.createTextOutput(JSON.stringify({ result: "success" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ result: "error", error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
