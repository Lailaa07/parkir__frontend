/**
 * Test Duration Detection - Frontend Calculation
 * Untuk verify bahwa durasi dihitung dengan benar
 */

// Test data dengan berbagai format waktu
const testCases = [
  {
    name: 'ISO Format (dari backend)',
    masuk: '2025-02-05T10:00:00Z',
    keluar: '2025-02-05T12:00:00Z',
    expectedHours: 2,
    expectedMinutes: 0
  },
  {
    name: 'Format MySQL (YYYY-MM-DD HH:MM:SS)',
    masuk: '2025-02-05 10:00:00',
    keluar: '2025-02-05 12:30:00',
    expectedHours: 2,
    expectedMinutes: 30
  },
  {
    name: 'Parkir 5 Jam',
    masuk: '2025-02-05 10:00:00',
    keluar: '2025-02-05 15:00:00',
    expectedHours: 5,
    expectedMinutes: 0
  },
  {
    name: 'Parkir 1 Jam 45 Menit',
    masuk: '2025-02-05 10:00:00',
    keluar: '2025-02-05 11:45:00',
    expectedHours: 1,
    expectedMinutes: 45
  },
  {
    name: 'Parkir 30 Menit',
    masuk: '2025-02-05 10:00:00',
    keluar: '2025-02-05 10:30:00',
    expectedHours: 0,
    expectedMinutes: 30
  },
  {
    name: 'Parkir 24 Jam',
    masuk: '2025-02-05 10:00:00',
    keluar: '2025-02-06 10:00:00',
    expectedHours: 24,
    expectedMinutes: 0
  }
];

// Function yang sama dengan frontend
function hitungDurasi(masuk, keluar) {
  try {
    let start = new Date(masuk);
    let end = new Date(keluar);
    
    if (isNaN(start.getTime())) {
      start = new Date(masuk.replace(' ', 'T'));
    }
    if (isNaN(end.getTime())) {
      end = new Date(keluar.replace(' ', 'T'));
    }
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      console.warn('Invalid date format:', masuk, keluar);
      return { hours: 0, minutes: 0 };
    }
    
    const diffMs = end.getTime() - start.getTime();
    
    if (diffMs < 0) {
      console.warn('End time before start time:', masuk, keluar);
      return { hours: 0, minutes: 0 };
    }
    
    const totalSeconds = Math.floor(diffMs / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    return { hours, minutes };
  } catch (error) {
    console.error('Error calculating duration:', error);
    return { hours: 0, minutes: 0 };
  }
}

// Run tests
console.log('🧪 TEST DURATION DETECTION\n');
console.log('===========================\n');

let passedTests = 0;
let failedTests = 0;

testCases.forEach((testCase, index) => {
  const result = hitungDurasi(testCase.masuk, testCase.keluar);
  const passed = 
    result.hours === testCase.expectedHours && 
    result.minutes === testCase.expectedMinutes;
  
  if (passed) {
    console.log(`✅ Test ${index + 1}: ${testCase.name}`);
    console.log(`   Input: ${testCase.masuk} → ${testCase.keluar}`);
    console.log(`   Result: ${result.hours}j ${result.minutes}m ✓`);
    passedTests++;
  } else {
    console.log(`❌ Test ${index + 1}: ${testCase.name}`);
    console.log(`   Input: ${testCase.masuk} → ${testCase.keluar}`);
    console.log(`   Expected: ${testCase.expectedHours}j ${testCase.expectedMinutes}m`);
    console.log(`   Got: ${result.hours}j ${result.minutes}m`);
    failedTests++;
  }
  console.log('');
});

console.log('===========================\n');
console.log(`✅ Passed: ${passedTests}/${testCases.length}`);
console.log(`❌ Failed: ${failedTests}/${testCases.length}`);
console.log('');

if (failedTests === 0) {
  console.log('🎉 SEMUA TEST BERHASIL!\n');
} else {
  console.log('⚠️  Ada beberapa test yang gagal.\n');
}
