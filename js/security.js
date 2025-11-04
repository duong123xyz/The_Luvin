// ==== CHẶN NHẤP CHUỘT PHẢI ====
document.addEventListener('contextmenu', function(e){
  e.preventDefault();
}, {passive: false});

// ==== CHẶN PHÍM TẮT THƯỜNG GẶP ====
document.addEventListener('keydown', function(e){
  // F12
  if (e.key === 'F12') {
    e.preventDefault();
    return false;
  }
  // Ctrl+U (View Source)
  if ((e.ctrlKey || e.metaKey) && (e.key === 'u' || e.key === 'U')) {
    e.preventDefault();
    return false;
  }
  // Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C (DevTools)
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) {
    e.preventDefault();
    return false;
  }
  // Ctrl+S / Ctrl+P (Save / Print)
  if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S' || e.key === 'p' || e.key === 'P')) {
    e.preventDefault();
    return false;
  }
}, {passive: false});

// ==== CHẶN COPY / CUT / SELECT ====
['copy','cut','selectstart'].forEach(function(evt){
  document.addEventListener(evt, function(e){
    e.preventDefault();
  }, {passive: false});
});

// ==== PHÁT HIỆN DEVTOOLS (Nhiều lớp) ====
// Cảnh báo: Vẫn không hoàn hảo 100% và có thể bị qua mặt.
(function detectDevTools() {
    var opened = false; // Cờ để tránh vòng lặp chuyển hướng
    var threshold = 160; // Ngưỡng thời gian (ms)
    
    // Lưu kích thước ban đầu
    var initialOuterWidth = window.outerWidth;
    var initialOuterHeight = window.outerHeight;

    // --- Hàm chuyển hướng chung ---
    function redirect() {
        if (opened) return; // Chỉ chuyển hướng một lần
        opened = true;
        console.warn('Phát hiện DevTools. Đang chuyển hướng...');
        window.location.href = 'https://www.google.com';
    }

    // --- Phương pháp 1: Dùng 'debugger' (Kiểm tra thời gian) ---
    function checkDebugger() {
        if (opened) return;
        var start = performance.now();
        debugger;
        var duration = performance.now() - start;
        if (duration > threshold) {
            redirect();
        }
    }

    // --- Phương pháp 2: Kiểm tra thay đổi kích thước (Phát hiện dock) ---
    function checkResize() {
        if (opened) return;

        var currentOuterWidth = window.outerWidth;
        var currentOuterHeight = window.outerHeight;
        var currentInnerWidth = window.innerWidth;
        var currentInnerHeight = window.innerHeight;

        // So sánh kích thước bên ngoài và bên trong
        // Nếu kích thước bên ngoài không đổi NHƯNG kích thước bên trong bị thu hẹp
        // (cho thấy DevTools được dock vào)
        var deviation = 150; // Độ lệch cho phép
        if (
            (currentOuterWidth === initialOuterWidth && currentInnerWidth < initialOuterWidth - deviation) ||
            (currentOuterHeight === initialOuterHeight && currentInnerHeight < initialOuterHeight - deviation)
        ) {
            redirect();
        }
        
        // Cập nhật lại kích thước ban đầu phòng trường hợp người dùng
        // thực sự thay đổi kích thước cửa sổ (không phải mở DevTools)
        // (Phương pháp này làm cho nó ít nhạy hơn nhưng tránh chuyển hướng sai)
        // Tuy nhiên, để bảo vệ, chúng ta sẽ không cập nhật.
        // Nếu người dùng tự resize, họ cũng có thể bị chuyển hướng.
    }

    // --- Chạy kiểm tra ---
    
    // Chạy kiểm tra 'debugger' liên tục
    setInterval(checkDebugger, 1000);
    
    // Chạy kiểm tra 'resize' liên tục (vì 'resize' event không bắt được khi DevTools mở)
    setInterval(checkResize, 1000); 

    // Thêm trình lắng nghe sự kiện 'resize' (bắt các trường hợp resize thủ công)
    window.addEventListener('resize', checkResize, { passive: true });

})();

