// Máy chủ chuyển tiếp (TURN) cho Đấu online. Không có thì hai máy chỉ nối thẳng được khi mạng cho phép,
// nhiều mạng (wifi trường, 4G, mạng công ty) sẽ chặn và khách báo "không nối được".
// Cách 1: điền tài khoản TURN cố định, ví dụ của ExpressTURN:
//   window.TURN_SERVERS = [{ urls: ['turn:<máy chủ>:3478', 'turns:<máy chủ>:443?transport=tcp'], username: '...', credential: '...' }];
// Cách 2: dùng Open Relay của Metered, đặt đường dẫn lấy thông tin TURN (có apiKey):
//   window.TURN_API = 'https://<tên-app>.metered.live/api/v1/turn/credentials?apiKey=...';
// Lưu ý: file này công khai trên web, ai xem mã nguồn cũng thấy, nên chỉ dùng tài khoản TURN miễn phí dành riêng cho game.
window.TURN_SERVERS = [];
window.TURN_API = '';
