// Đổi nội dung thiệp tại đây, lưu tệp dưới dạng UTF-8 và tải lại trang.
// Mẫu 2: Đỏ Nhung - Vàng Kim Cổ Điển (tham khảo phong cách EWedding #15).
// Số tài khoản và mã QR bên dưới hiện là dữ liệu mẫu để xem trước.
window.WEDDING = {
  DOMAIN: "https://thay-ten-mien.example/", // Đồng thời thay hai thẻ og: trong index.html.
  RSVP_ENDPOINT: "", // Dán URL Web App Google Apps Script (/exec) để lưu Excel (Google Sheets) & đọc Sổ cưới công khai.

  groom: {
    name: "Hạnh",
    fullName: "Phạm Hạnh",
    role: "Chú rể",
    side: "Nhà trai",
    parents: ["Ông Phạm Văn Kiều", "Bà Hà Thị Liên"],
    photo: "./assets/chu-re.jpg",
    bank: {
      name: "Vietcombank",
      holder: "PHAM HANH",
      number: "000012345678",
      qr: "./assets/qr-trai.svg",
    },
  },
  bride: {
    name: "Trang",
    fullName: "Lê Thị Trang",
    role: "Cô dâu",
    side: "Nhà gái",
    parents: ["Ông Lê Văn Quân", "Bà Lê Thị Nụ"],
    photo: "./assets/co-dau.jpg",
    bank: {
      name: "Techcombank",
      holder: "LE THI TRANG",
      number: "000087654321",
      qr: "./assets/qr-gai.svg",
    },
  },

  // Giờ Việt Nam, sắp xếp theo thời gian. Mốc đầu dùng để đếm ngược.
  event: {
    date: "2027-01-17", // YYYY-MM-DD (Chủ nhật)
    lunarDate: "Tức ngày 10 tháng 12 năm Bính Ngọ",
    schedule: [
      { time: "16:00", label: "Đón khách", note: "Gặp gỡ và chụp ảnh lưu niệm", image: "./assets/tl-don-khach.png", icon: "camera-icon" },
      { time: "16:30", label: "Lễ thành hôn", note: "Trao nhẫn và lời thề nguyện", image: "./assets/tl-le-thanh-hon.png", icon: "rings-mini" },
      { time: "17:00", label: "Khai tiệc", note: "Bữa cơm thân mật cùng gia đình", image: "./assets/tl-khai-tiec.png", icon: "champagne" },
    ],
    endTime: "20:00",
    // Hai địa điểm đám cưới: Nhà trai (đã điền) và Nhà gái (chờ bổ sung thông tin & link Google Maps).
    venues: [
      {
        side: "Nhà trai",
        venue: "Nhà Văn Hóa",
        room: "Thôn Cao 1",
        address: "Xã Chấn Thịnh, Tỉnh Lào Cai",
        maps: "https://www.google.com/maps/search/?api=1&query=Nha+Van+Hoa+Thon+Cao+1+Xa+Chan+Thinh+Tinh+Lao+Cai",
      },
      {
        side: "Nhà gái",
        venue: "Đang cập nhật",
        room: "",
        address: "Địa chỉ và bản đồ sẽ được cập nhật sau.",
        maps: "",
      },
    ],
    // Khóa tương thích ngược nếu cần dùng 1 địa điểm.
    venue: "Nhà Văn Hóa",
    room: "Thôn Cao 1",
    address: "Xã Chấn Thịnh, Tỉnh Lào Cai",
    maps: "https://www.google.com/maps/search/?api=1&query=Nha+Van+Hoa+Thon+Cao+1+Xa+Chan+Thinh+Tinh+Lao+Cai",
  },

  // Để trống envelope để dùng phong bì đỏ nhung & sáp vàng SVG đồng bộ màu sắc.
  envelope: "",
  useSvgEnvelope: true,
  petals: true, // Tự ẩn khi thiết bị yêu cầu giảm chuyển động.
  branch: "./assets/hoa-lan.svg",
  texture: "./assets/paper.svg",
  music: "./assets/ngay-nay-nguoi-con-gai-nay.mp3",
  bgm: {
    enabled: true,
    autoplayOnOpen: true,
    loop: true,
    localVolume: 0.45, // MP3, từ 0 đến 1
    showTrackPicker: true,
    playlist: [], // Để trống để dùng music. Mỗi bài gồm src, title và artist, xem README.md.
  },
  cover: "./assets/bia.jpg",
  coverAlt: "Cô dâu và chú rể trong nắng sớm",
  polaroids: [
    { src: "./assets/san-vuon.jpg", alt: "Sánh bước dưới hàng cây", caption: "Khởi đầu hành trình" },
    { src: "./assets/nhan-cuoi.jpg", alt: "Đôi nhẫn cưới", caption: "Lời hẹn trăm năm" },
  ],
  album: [
    { src: "./assets/san-vuon.jpg", alt: "Sánh bước dưới hàng cây" },
    { src: "./assets/nhan-cuoi.jpg", alt: "Đôi nhẫn cưới" },
    { src: "./assets/khieu-vu.jpg", alt: "Điệu nhảy giữa vườn" },
    { src: "./assets/bia.jpg", alt: "Bên nhau trong nắng sớm" },
    { src: "./assets/chu-re.jpg", alt: "Nụ cười chú rể" },
    { src: "./assets/co-dau.jpg", alt: "Cô dâu và bó hoa trắng" },
  ],

  // Lời chúc mẫu cho bản xem trước khi chưa gắn Google Sheets RSVP_ENDPOINT
  sampleWishes: [
    {
      name: "Anh Hoàng và chị Mai",
      side: "Chú rể",
      wish: "Chúc hai em trăm năm hạnh phúc, luôn yêu thương và đồng hành cùng nhau trên mọi chặng đường!",
    },
    {
      name: "Bạn Hương",
      side: "Cô dâu",
      wish: "Hạnh phúc viên mãn nhé đôi bạn trẻ! Hẹn gặp nhau trong ngày vui rực rỡ sắp tới.",
    },
  ],

  // Lời mời, nhãn và thông báo
  text: {
    title: "Thiệp mời lễ cưới",
    defaultGuest: "Quý Khách",
    salutation: "Trân trọng kính mời",
    open: "Mở thiệp mời",
    play: "Bật nhạc",
    pause: "Tắt nhạc",
    musicOnOpen: "Phát nhạc khi mở thiệp",
    musicOffOpen: "Mở thiệp không nhạc",
    trackPicker: "Chọn bài hát",
    closePicker: "Đóng trình chọn bài",
    track: "Bài hát",
    previousTrack: "Bài trước",
    nextTrack: "Bài sau",
    retryMusic: "Chạm để phát nhạc",
    saveDate: "Save the Date",
    motto: "Trăm năm tình viên mãn",
    invitation: "Tới dự bữa cơm thân mật mừng lễ thành hôn cùng gia đình chúng tôi.",
    welcome: "Sự hiện diện của Quý khách là niềm vinh hạnh cho gia đình chúng tôi!",
    familyHeading: "Cô dâu & Chú rể",
    familyIntro: "Hai bên gia đình",
    dateHeading: "Ngày chung đôi",
    scheduleHeading: "Lịch trình hôn lễ",
    calendarLabel: "Lễ cưới & Tiệc cưới",
    month: "Tháng",
    yearLabel: "Năm",
    weekdays: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
    days: ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"],
    countdown: "Cùng đếm ngược",
    units: ["Ngày", "Giờ", "Phút", "Giây"],
    started: "Ngày vui đã đến!",
    finished: "Cảm ơn bạn đã cùng chúng mình lưu giữ ngày đáng nhớ này.",
    venueLabel: "Địa điểm tổ chức",
    venueHeading: "Rất hân hạnh được đón tiếp",
    directions: "Chỉ đường Google Maps",
    photos: "Our Album",
    galleryHeading: "Khoảnh khắc của chúng mình",
    previous: "Ảnh trước",
    next: "Ảnh sau",
    close: "Đóng",
    rsvp: "Hồi âm",
    confirm: "Xác nhận tham dự",
    deadline: "Mong bạn hồi âm trước ngày 10/01/2027 để chúng mình đón tiếp thật chu đáo.",
    name: "Dấu ấn của bạn",
    nameHint: "Để lại tên hoặc dấu ấn để chúng ta nhận ra nhau nhé...",
    side: "Bạn là người thương của Chú rể hay Cô dâu?",
    attendance: "Hẹn gặp bạn trong ngày hạnh phúc nhé?",
    yes: "Hẹn gặp ngày cưới",
    no: "Gửi yêu thương từ xa",
    count: "Số người tham dự",
    countHint: "Tính cả bạn",
    wish: "Lời chúc",
    wishHint: "Gửi đôi lời yêu thương đến cô dâu và chú rể...",
    submitPrivate: "Gửi lời chúc riêng",
    submitPublic: "Ghi lời chúc vào sổ cưới",
    publicNote: "Lời chúc trong sổ cưới sẽ được hiển thị công khai.",
    sending: "Đang gửi…",
    sentPrivate: "Đã gửi lời chúc riêng thành công và lưu vào bảng Excel. Cảm ơn bạn!",
    sentPublic: "Đã ghi lời chúc vào sổ cưới công khai và lưu vào bảng Excel. Cảm ơn bạn!",
    simulatedPrivate: "Gửi thử lời chúc riêng thành công (bản xem trước, chưa kết nối Google Sheets/Excel).",
    simulatedPublic: "Đã ghi thử vào sổ cưới bên dưới (chỉ lưu tạm trên trình duyệt này cho đến khi kết nối Google Sheets/Excel).",
    failed: "Chưa nhận được xác nhận từ máy chủ. Vui lòng kiểm tra kết nối hoặc liên hệ cô dâu, chú rể.",
    invalidName: "Vui lòng nhập tên hoặc dấu ấn của bạn.",
    invalidPublicWish: "Vui lòng viết lời chúc trước khi ghi vào sổ cưới.",
    guestbookTitle: "Sổ cưới lời chúc",
    guestbookEmpty: "Hãy là người đầu tiên gửi lời chúc vào sổ cưới nhé!",
    gift: "Hộp mừng cưới",
    giftNote: "Thông tin mẫu để xem trước. Vui lòng không chuyển tiền.", // Thay khi dùng STK và QR thật.
    bank: "Ngân hàng",
    holder: "Chủ tài khoản",
    number: "Số tài khoản",
    qr: "Mã QR",
    copy: "Sao chép STK",
    copied: "Đã sao chép số tài khoản.",
    manualCopy: "Hãy nhấn giữ số tài khoản để sao chép.",
    thanks: "Lời cảm ơn",
    farewell: "Cảm ơn bạn đã dành thời gian đọc thiệp. Hẹn gặp bạn trong ngày chúng mình về chung một nhà!",
    backTop: "Về đầu thiệp",
  },

  // Nội dung của công cụ offline tao-link.html
  links: {
    title: "Tạo link mời cưới",
    intro: "Mỗi dòng là một khách mời. Bạn có thể dán thẳng một cột tên từ Excel.",
    base: "URL gốc của thiệp",
    names: "Danh sách khách mời",
    hint: "Anh Hoàng và chị Mai\nGia đình cô Lan\nBạn Hương",
    error: "Nhập URL đầy đủ bắt đầu bằng https:// hoặc http://.",
    results: "Link đã tạo",
    copy: "Copy từng link",
    copied: "Đã sao chép",
    manual: "Link đã được chọn. Nhấn Ctrl+C để sao chép.",
    csv: "Tải danh sách CSV",
    file: "danh-sach-khach-moi.csv",
    headers: ["Tên khách mời", "Link thiệp"],
  },
};
