# Thiệp cưới web tĩnh

## Mở trên Windows

1. Mở thư mục `D:\Project\damcuoi\ThiepTrang` bằng File Explorer rồi nhấp đúp **index.html**. Chrome hoặc Edge có thể mở trực tiếp. Không cần cài thư viện hay chạy build.
2. Bấm vào phong bì hoặc **Mở thiệp mời**. Trước khi mở, đĩa nhạc ở góc phải cho phép chọn mở thiệp trong im lặng. Sau khi mở, bấm đĩa để phát hoặc tạm dừng.
3. Thêm `?khach=Anh+Nam+%26+Chi+Lan` sau `index.html` để thử tên khách. Khi đường dẫn thiếu tên hoặc tên chỉ có khoảng trắng, thiệp hiện “Quý Khách”.
4. Thử gửi RSVP. Khi `RSVP_ENDPOINT` còn trống, thiệp báo gửi thử thành công và **không lưu dữ liệu**.

Mở thẳng `index.html` qua `file://` vẫn xem được toàn bộ thiệp và phát nhạc MP3 cục bộ. Dùng F12 rồi Ctrl+Shift+M trong Chrome hoặc Edge để xem ở khung điện thoại.

## Thay nội dung

Sửa [config.js](./config.js) bằng trình soạn thảo văn bản, giữ dấu nháy, dấu phẩy và mã hóa UTF-8. Lưu rồi tải lại trang bằng Ctrl+F5. Các tên, tài khoản, nghi thức và giờ tổ chức trong bản xem trước đều là ví dụ.

| Mục trong `config.js` | Việc cần làm |
| --- | --- |
| `groom`, `bride` | Điền tên ngắn, họ tên đầy đủ, cha mẹ hai bên và ảnh chân dung. |
| `event.date`, `event.lunarDate` | Nhập ngày dương dạng `YYYY-MM-DD` và tự cập nhật ngày âm tương ứng. Lịch tháng tự đánh dấu ngày dương. |
| `event.schedule`, `event.endTime` | Nhập ít nhất một mốc, theo thứ tự giờ Việt Nam `HH:mm`. Mốc đầu là lúc đồng hồ về 0 và file lịch bắt đầu. Giờ kết thúc sớm hơn hoặc bằng giờ bắt đầu được tính sang hôm sau. |
| `event.venue`, `room`, `address`, `maps` | Thay địa điểm, sảnh, địa chỉ và đường dẫn Google Maps. Kiểm tra ghim chỉ đường trên điện thoại. |
| `text` | Thay lời mời, hạn xác nhận `deadline`, nhãn, lời cảm ơn và thông báo. |
| `DOMAIN` | Điền URL đầy đủ của thiệp, kể cả thư mục con nếu có. Ví dụ `https://ten-mien-cua-ban.vn/thiep/`. |
| `RSVP_ENDPOINT` | Để trống khi thử giao diện. Dùng URL Web App `/exec` khi cần lưu phản hồi. |

Ngày mẫu 18/04/2027 được [đối chiếu với lịch âm Việt Nam](https://amlichvn.net/ngay/2027-04-18/). Địa chỉ minh họa lấy từ [trang thông tin Dalat Palace](https://www.dalatpalacehotel.com/thong-tin-chung/).

### Ảnh, nhạc và hộp mừng

- Chép tệp mới vào `assets/`. Có thể ghi đè tệp cùng tên hoặc đổi đường dẫn trong cấu hình, chẳng hạn `"./assets/anh-cuoi-01.jpg"`. Phân biệt chữ hoa, chữ thường khi lên host. Không dùng đường dẫn ổ đĩa Windows trong cấu hình.
- `envelope` là ảnh nền 3:2 cho phong bì SVG. Con dấu lấy chữ đầu từ `groom.name` và `bride.name`. Đặt `useSvgEnvelope: false` khi dùng ảnh phong bì riêng đã có dấu. Nếu thiếu ảnh, thiệp tự dùng SVG. Đặt `petals: false` để tắt cánh hoa. Thiết bị bật giảm chuyển động sẽ tự tắt cánh hoa, xoay đĩa và chuyển cảnh.
- `cover` là ảnh bìa, ưu tiên khung dọc 4:5. Đổi `coverAlt` cho phù hợp. Ảnh hai bên nằm ở `groom.photo` và `bride.photo`.
- Trong `album`, thêm hoặc bỏ từng dòng có `src` và `alt`. Dùng ảnh JPG hoặc WebP dung lượng nhỏ, đặt chủ thể gần giữa. Ảnh thu nhỏ hiển thị vuông, khi chạm sẽ xem toàn ảnh. Nếu đổi tên ảnh đã dùng nhiều nơi, cập nhật cả các dòng album.
- **QR mẫu chỉ chứa chữ, không dùng để chuyển tiền.** Đổi đủ `bank.name`, `holder`, `number` và `qr` riêng cho từng bên. Giữ STK trong dấu nháy để không mất số 0 đầu. Dùng ảnh QR xuất từ ứng dụng ngân hàng. Thử quét và kiểm tra tên, số tài khoản cả hai tab trước khi xóa hoặc sửa `text.giftNote`. Để `qr: ""` nếu chỉ muốn hiện STK.
- Bộ font Google Fonts được lưu cục bộ trong `assets/fonts/` kèm giấy phép OFL. Giữ cả thư mục để thiệp hiển thị đúng dấu tiếng Việt khi offline.

### Nhạc nền

Chỉnh mục `bgm` trong [config.js](./config.js). `enabled: false` tắt toàn bộ trình phát. `autoplayOnOpen: false` để khách tự bật nhạc sau khi mở thiệp. Trước khi mở, khách cũng có thể bấm đĩa để đổi lựa chọn này.

#### MP3 cục bộ

Thiệp dùng thẻ `<audio>` và tệp MP3 cục bộ, có thể mở trực tiếp từ `index.html` mà không cần máy chủ hoặc API bên ngoài.

**Một bài** — Thả tệp MP3 bạn có quyền sử dụng vào `assets/` và giữ `bgm.playlist` trống. Nếu đổi tên tệp, sửa `music` trong `config.js`. Để tắt nhạc hoàn toàn, dùng `music: ""` và `playlist: []`.

**Nhiều bài** — Chép các tệp vào `assets/`, rồi thay dòng `playlist: []` trong `bgm` bằng danh sách của bạn.

```js
playlist: [
  { src: "./assets/music.mp3", title: "Ngày chung đôi", artist: "Piano" },
  { src: "./assets/bai-2.mp3", title: "Hẹn ước", artist: "Guitar" },
],
```

Danh sách có bài sẽ được ưu tiên. `localVolume` từ 0 đến 1, mặc định 0.45. Với cấu hình cũ chưa có `localVolume`, ứng dụng vẫn đọc `volume` theo thang 0–1. Trên iOS có thể cần dùng phím âm lượng. `loop: true` lặp bài hiện tại, `false` phát lần lượt đến cuối. Với ít nhất hai bài và `showTrackPicker: true`, chạm nút danh sách cạnh đĩa sau khi mở thiệp để chọn bài trước hoặc sau.

Nhạc bắt đầu khi chạm mở, tự dừng khi ẩn trang và chỉ tiếp tục nếu trước đó đang phát. Nếu trình duyệt chặn phát, chạm lại đĩa. Nếu đĩa biến mất, kiểm tra tên, chữ hoa/thường, đường dẫn và khả năng phát của tệp MP3 rồi tải lại thiệp.

## Nối Google Sheets

1. Tạo một bảng tính riêng trên Google Sheets. Sao chép ID giữa `/d/` và `/edit` trong URL. Chọn múi giờ Việt Nam trong phần cài đặt bảng tính nếu cần.
2. Trong bảng tính, mở **Tiện ích mở rộng → Apps Script**. Dán nội dung [google-apps-script.gs](./google-apps-script.gs) vào `Code.gs`. Thay `DAN_ID_BANG_TINH_VAO_DAY` bằng ID vừa lấy và lưu.
3. Chọn **Triển khai → Bản triển khai mới → Ứng dụng web**. Chọn chạy với tư cách tài khoản của bạn. Nếu muốn khách không cần đăng nhập, chọn **Bất kỳ ai** ở quyền truy cập ứng dụng web. Cấp quyền cho script khi được hỏi. Giữ bảng tính ở chế độ riêng tư.
4. Sao chép URL triển khai kết thúc bằng `/exec` vào `RSVP_ENDPOINT`. Không dùng URL chỉnh sửa bảng hay URL thử nghiệm `/dev`.
5. Mở thiệp qua HTTP hoặc HTTPS trong cửa sổ riêng tư. Gửi thử và kiểm tra tab **RSVP** trong bảng tính. Mỗi lần gửi hợp lệ tạo một dòng. Khách chọn “Không thể đến” có số người bằng 0. Thử cùng lúc từ hai tab nếu cần kiểm tra khóa ghi.
6. Khi thay mã `.gs`, vào **Triển khai → Quản lý bản triển khai → Chỉnh sửa**, chọn phiên bản mới và triển khai lại. Nếu thay URL, cập nhật `config.js`.

Thiệp gửi chuỗi JSON bằng POST với `Content-Type: text/plain;charset=utf-8` để tránh CORS preflight. Mã chỉ xác nhận gửi thật khi máy chủ trả HTTP thành công và JSON có `ok: true`. Nếu có lỗi, kiểm tra bảng trước khi gửi lại để tránh trùng dòng, rồi kiểm tra quyền truy cập Web App, ID, URL và nhật ký thực thi trong Apps Script. Không chạy trực tiếp `doPost` trong trình soạn thảo vì hàm cần dữ liệu POST.

URL nhận RSVP nằm trong mã công khai. Bất kỳ ai có URL đều có thể gửi yêu cầu nếu ứng dụng cho phép khách ẩn danh. Chỉ thu thập thông tin cần thiết và ngừng triển khai sau sự kiện khi không cần nhận thêm phản hồi. Xem [hướng dẫn Web App của Google](https://developers.google.com/apps-script/guides/web) và [khóa ghi của Apps Script](https://developers.google.com/apps-script/reference/lock/lock).

## Tạo link khách mời offline

Mở [tao-link.html](./tao-link.html) trực tiếp, giữ `config.js` cùng thư mục. Nhập URL công khai của thiệp rồi dán một cột tên từ Excel, mỗi dòng một người hoặc gia đình. Công cụ bỏ qua dòng trống, giữ tham số có sẵn và thay tham số `khach`. Không cần tự mã hóa dấu, dấu cách hoặc ký tự `&`.

Dùng **Copy từng link** trên dòng tương ứng hoặc **Tải danh sách CSV** để lưu hai cột bằng UTF-8 có BOM. Nếu Excel dồn hai cột vào một, nhập qua **Data → From Text/CSV**, chọn UTF-8 và dấu phẩy. Công cụ xử lý tên tại máy. Tên khách có trong link nên chỉ gửi đúng người nhận.

## Checklist trước khi đăng lên host

- [ ] Đã thay dữ liệu mẫu, ngày âm, hạn RSVP, ảnh, nhạc, địa chỉ, thông tin ngân hàng và lời nhắc QR mẫu.
- [ ] Đã thay `DOMAIN` và hai placeholder `thay-ten-mien.example` trong [index.html](./index.html). `og:url` phải là URL thiệp đầy đủ, không kèm tên khách. `og:image` phải là URL ảnh công khai, cả hai bắt đầu bằng `https://`. Các thẻ này ghi trực tiếp trong HTML để bot chia sẻ đọc được khi không chạy JS.
- [ ] **Chỉ upload** `index.html`, `style.css`, `script.js`, `config.js` và thư mục `assets/` kèm font và giấy phép. Bỏ tài nguyên mẫu không còn dùng.
- [ ] **Giữ ở máy** `.agents/`, `tao-link.html`, `google-apps-script.gs`, `README.md`, tệp CSV, Excel, ảnh gốc và mọi danh sách khách. Không để mật khẩu hay khóa bí mật trong `config.js`.
- [ ] Đã mở link HTTPS từ Zalo và Messenger trên điện thoại, thử tên khách, nhạc, ảnh, tải lịch, chỉ đường, sao chép STK và kiểm tra đúng một dòng mới trong Sheets. Nếu WebView chặn tải lịch, mở liên kết bằng trình duyệt ngoài.
- [ ] Đã kiểm tra ảnh chia sẻ bằng link thật rồi mới tạo danh sách link gửi đi.

<details>
<summary>Nguồn hình mẫu và câu lệnh tạo ảnh</summary>

Hình minh họa được tạo bằng công cụ ImageGen tích hợp. Ảnh phong bì lưu tại `assets/phong-bi.webp`. Sáu ô của bộ ảnh được lưu theo thứ tự tại `assets/bia.jpg`, `assets/chu-re.jpg`, `assets/co-dau.jpg`, `assets/san-vuon.jpg`, `assets/nhan-cuoi.jpg` và `assets/khieu-vu.jpg`.

```text
Use case: product-mockup
Asset type: isolated centerpiece for a fine-art Vietnamese wedding invitation website, horizontal 3:2 photograph.
Primary request: luxurious, photorealistic wedding stationery still life, directly overhead flat lay, exactly one closed, perfectly horizontal landscape envelope made of richly textured matte sage olive green handmade paper. The back flap is a large downward V triangle, with a very fine inset antique gold foil line following the flap edges, sealed at the center with a large dimensional champagne gold wax seal embossed with a delicate botanical olive sprig. No lettering. Nestled behind the envelope and peeking out organically from the upper LEFT and lower RIGHT corners are a few lifelike small ivory garden roses and delicate white baby's breath with long graceful leafy olive sprigs. A loosened, trailing pale ivory silk chiffon ribbon peeks out from under the envelope on the lower left and right. Beautiful restrained asymmetric florist arrangement with airy gaps. Keep the front of the envelope clean, clearly visible and unobstructed.
Composition: the envelope itself makes up 73 percent of image width. The surrounding delicate florals and ribbon reach nearly to the edges of the frame. Entire composition visible, no cropped tips. The paper envelope is the star. Elegant, high-end realistic tactile details with soft natural directional sunlight from upper left and soft contact shadows under the objects. Background seamless plain WHITE for blending on cream, no horizon, no visible table texture. No writing, no stamps or words, no additional envelopes, no stationery cards, no frame, no UI, no other props.
```

```text
Use case: photorealistic-natural
Asset type: Single edge-to-edge editorial wedding photography contact sheet with exactly six different rectangular photos in a strict 3-column by 2-row grid. Landscape 3:2 overall sheet, every cell SQUARE. No margins, NO gutters, no text or borders of any kind. All six panels touch. High resolution. The sequence depicts the SAME young adult Vietnamese couple, bride with black hair in low bun in a minimalist ivory off-shoulder satin wedding gown with long veil holding a small white bouquet, groom with neatly styled black hair and black tuxedo with black bowtie, outdoor wedding shoot at a romantic European-style cream villa garden near Da Lat, morning sun, olive trees, warm natural film colors, candid fine-art wedding photography. Maintain the same realistic people in their late 20s, same appearance and costumes throughout.
Top left: the hero image, an intimate medium waist-up frontal portrait, groom on left bride on right leaning their foreheads tenderly together in profile, happy smiles, white veil floating to right, against sunlit greenery in soft focus; keep both faces near center with headroom. Top middle: a medium solo portrait of just the groom in tuxedo smiling in warm light with soft olive greenery in background. Top right: medium solo portrait of just the beautiful bride smiling with white flowers in front of soft olive greenery. Bottom left: a pulled-back elegant long shot of the couple walking hand in hand down stone steps next to the ivory villa and tall cypress, long train behind them. Bottom middle: romantic macro of two gold wedding rings on an ivory satin ribbon among white roses and olive leaves, no people. Bottom right: candid graceful wedding dance twirl with the couple laughing in late afternoon light on the lawn backlit by sun, veil in air. All panels are realistic photos with editorial fashion composition, subtle grain, warm muted tonal harmony, correct hands and natural skin. No type, no watermarks, no rounded corners. Perfectly equal sized grid.
```

</details>
