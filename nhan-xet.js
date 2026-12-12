/* ==========================================================
   nhan-xet.js : làm cho phần "Biểu mẫu & Đánh giá / Nhận xét" ở trang con hoạt động
   - Thêm một thẻ script có src="nhan-xet.js" ngay trước thẻ đóng body của trang con
   - Nhận xét mới hiện ngay trên đầu danh sách, có chấm sao 1 đến 5 và điểm trung bình
   - Nhận xét được nhớ trong trình duyệt của người viết (tải lại trang vẫn còn),
     người khác truy cập sẽ KHÔNG thấy vì trang chưa có máy chủ lưu dữ liệu
   ========================================================== */
(function () {
    "use strict";

    var khung = document.getElementById("danh-gia");
    if (!khung) { return; }
    var form = khung.querySelector("form");
    var danhSach = khung.querySelector(".comments-list");
    if (!form || !danhSach) { return; }
    var oTen = form.querySelector("input[type=text]");
    var oSao = form.querySelector("select");
    var oND = form.querySelector("textarea");
    if (!oTen || !oSao || !oND) { return; }

    var KHOA = "nhanXet:" + window.location.pathname;
    var NHAN = ["Chưa hay", "Tạm được", "Bình thường", "Hay", "Xuất sắc"];
    var boNho = null;   // dự phòng khi trình duyệt không cho lưu

    function chuoiSao(n) { return "★".repeat(n) + "☆".repeat(5 - n); }

    function tao(the, lop, chu) {
        var e = document.createElement(the);
        if (lop) { e.className = lop; }
        if (chu !== undefined) { e.textContent = chu; }
        return e;
    }

    function docKho() {
        try {
            var s = localStorage.getItem(KHOA);
            return s ? JSON.parse(s) : [];
        } catch (e) {
            return boNho || [];
        }
    }

    function ghiKho(ds) {
        try { localStorage.setItem(KHOA, JSON.stringify(ds)); }
        catch (e) { boNho = ds; }
    }

    // Đủ 5 mức sao (bản cũ chỉ có 3, 4, 5 sao)
    oSao.textContent = "";
    for (var n = 5; n >= 1; n--) {
        var op = tao("option", "", chuoiSao(n) + " (" + n + " sao - " + NHAN[n - 1] + ")");
        op.value = String(n);
        oSao.appendChild(op);
    }
    oTen.maxLength = 40;
    oND.maxLength = 600;

    // Dòng điểm trung bình đặt ở đầu danh sách
    var dongTB = tao("div", "nx-tb");
    dongTB.style.cssText = "font-family:Arial,sans-serif;font-size:13px;font-weight:bold;color:#16304a";
    danhSach.insertBefore(dongTB, danhSach.firstChild);

    function capNhatTB() {
        var cacSao = danhSach.querySelectorAll(".comment-stars");
        var tong = 0;
        for (var i = 0; i < cacSao.length; i++) { tong += cacSao[i].textContent.split("★").length - 1; }
        dongTB.textContent = cacSao.length === 0
            ? "Chưa có đánh giá nào."
            : "Điểm trung bình: " + (tong / cacSao.length).toFixed(1) + " / 5 sao (" + cacSao.length + " đánh giá)";
    }

    function taoThe(muc) {
        var the = tao("div", "comment-card");
        var dau = tao("div", "comment-header");
        dau.appendChild(tao("span", "", muc.ten));
        dau.appendChild(tao("span", "comment-stars", chuoiSao(muc.sao)));
        the.appendChild(dau);
        the.appendChild(tao("p", "comment-text", muc.nd));
        var xoa = tao("button", "", "Xóa nhận xét của tôi");
        xoa.type = "button";
        xoa.style.cssText = "border:none;background:none;color:#c62828;cursor:pointer;font:12px Arial,sans-serif;padding:0";
        xoa.addEventListener("click", function () {
            ghiKho(docKho().filter(function (m) { return m.id !== muc.id; }));
            the.parentNode.removeChild(the);
            capNhatTB();
        });
        the.appendChild(xoa);
        return the;
    }

    function chenDau(muc) {
        danhSach.insertBefore(taoThe(muc), dongTB.nextSibling);
    }

    // Khôi phục nhận xét đã viết trước đó (cũ nhất trước, để cái mới nhất nằm trên cùng)
    docKho().forEach(chenDau);
    capNhatTB();

    // Dòng thông báo dưới nút gửi
    var thongBao = tao("p");
    thongBao.setAttribute("role", "alert");
    thongBao.style.cssText = "margin:10px 0 0;font:bold 13px Arial,sans-serif;display:none";
    form.appendChild(thongBao);

    function bao(chu, loi) {
        thongBao.textContent = chu;
        thongBao.style.color = loi ? "#c62828" : "#2e7d32";
        thongBao.style.display = "block";
    }

    form.setAttribute("novalidate", "novalidate");
    form.addEventListener("submit", function (e) {
        e.preventDefault();
        var ten = oTen.value.trim();
        var nd = oND.value.trim();
        var sao = parseInt(oSao.value, 10);
        if (ten === "") { bao("Hãy nhập tên người đọc.", true); oTen.focus(); return; }
        if (nd.length < 5) { bao("Nhận xét cần có ít nhất 5 ký tự.", true); oND.focus(); return; }
        var muc = { id: Date.now() + "-" + Math.random().toString(36).slice(2, 6), ten: ten, sao: sao, nd: nd };
        var ds = docKho();
        ds.push(muc);
        ghiKho(ds);
        chenDau(muc);
        capNhatTB();
        bao("Đã thêm nhận xét của bạn.", false);
        oTen.value = "";
        oND.value = "";
        oSao.value = "5";
    });
})();
