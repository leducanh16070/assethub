# 🏦 Asset Hub - Enterprise Portfolio NestJS Core Backend (Production-Ready)

Chào mừng bạn đến với hạt nhân xử lý nghiệp vụ của hệ thống **ASSET HUB**. Đây là mã nguồn backend hoàn chỉnh được viết trên nền tảng **NestJS (TypeScript)**, kết nối vững chắc với cơ sở dữ liệu **PostgreSQL** thông qua **TypeORM**, sử dụng **Redis** cho caching/phân phối tải và tuân thủ các tiêu chuẩn bảo mật khắt khe nhất của các định chế tài chính quốc tế.

---

## 🏗️ 1. Bản Đồ Kiến Trúc Hệ Thống (Architectural Structure)

Kiến trúc mã nguồn được cấu trúc theo triết lý **Domain-Driven Modular Architecture**, tách biệt triệt để trách nhiệm giữa các gói dịch vụ giúp nâng cao tính đóng gói, dễ mở rộng và bảo trì độc lập:

```text
/nestjs-backend
├── src/
│   ├── main.ts                       # Điểm khởi tạo Bootstrap chính (Enforces TLS 1.3, CORS, Validation)
│   ├── app.module.ts                 # Mô-đun gốc liên kết cấu hình, cơ sở dữ liệu và các phân hệ dịch vụ
│   ├── common/                       # Khối dùng chung (Interceptors, Filters, Guards, Decorators)
│   │   ├── decorators/               # Custom Decorators (định vị phân quyền tài nguyên)
│   │   ├── filters/                  # Global Exception Filters (chống lộ thông tin kỹ thuật)
│   │   ├── guards/                   # Guards xác thực JWT, LDAP và phân quyền hạt nhân
│   │   ├── interceptors/             # Định dạng phản hồi REST chuẩn, đo lường trễ hệ thống
│   │   └── utils/                    # Mã hóa đối xứng AES-GCM-256 bảo vệ dữ liệu nhạy cảm
│   ├── config/                       # Quản lý tệp cấu hình môi trường và cấu hình TypeORM
│   ├── database/                     # Chứa các tập lệnh di chuyển lược đồ và dữ liệu mẫu
│   │   ├── migrations/               # PostgreSQL schema migrations (TypeORM)
│   │   └── seeds/                    # Seed khởi tạo cơ sở dữ liệu tự động
│   └── modules/                      # Các phân hệ nghiệp vụ chính (Sub-systems)
│       ├── health/                   # Giám sát sức khỏe máy chủ (DB, Cache, Disk Space)
│       ├── audit/                    # Nhật ký hoạt động bất biến (Immutable Audit Logs, CSV compliance export)
│       ├── auth/                     # Cổng kiểm soát truy cập (JWT, Token Refresh, LDAP Directory)
│       ├── user/                     # Danh bạ người dùng & Phân cấp RBAC
│       ├── project/                  # Danh mục dự án quỹ & Liên kết cán bộ quản lý
│       ├── risk/                     # Quản trị rủi ro & Bộ công cụ giả lập Stress-Testing
│       ├── transaction/              # Trùng khớp sổ cái giao dịch (Nguyên tắc kiểm soát kép 4-Mắt)
│       └── banking/                  # Cổng kết nối Ngân Hàng chuyên sâu (Before-After audit hooks)
├── Dockerfile                        # Multi-stage production container build (non-root execution)
├── docker-compose.yml                # Khởi chạy tức thì PostgreSQL + Redis + NestJS Application
├── docker-compose.prod.yml           # Khởi chạy môi trường Production tích hợp Nginx SSL
├── docker-compose.monitoring.yml     # Hệ thống thu thập chỉ số hiệu năng (Prometheus + Grafana)
├── nginx.conf                        # Cấu hình Reverse Proxy tăng cường, TLS 1.3, Rate-limiting
├── prometheus.yml                    # Trình quét dọn cấu hình Scrape metrics ứng dụng và DB
├── scripts/
│   └── backup.sh                     # Tập lệnh Shell tự động sao lưu, mã hóa GPG, đồng bộ S3/NFS
├── package.json                      # Quản lý gói phụ thuộc và các câu lệnh vận hành
└── tsconfig.json                     # Cấu hình biên dịch TypeScript nghiêm ngặt (Strict null-checks)
```

---

## 🔒 2. Quy Chuẩn Tiêu Chí Bảo Mật & Tuân Thủ (Security Compliance)

Phân hệ backend của **Asset Hub** được áp dụng nghiêm ngặt các rào cản phòng vệ sau:

1. **Giao thức truyền tin TLS 1.3**: Tại `main.ts`, máy chủ được thiết kế để chỉ chấp nhận kết nối HTTPS bảo mật bằng TLS 1.3 (loại bỏ hoàn toàn các lỗ hổng từ SSLv3, TLS 1.0, và 1.1).
2. **Khóa chống lộ thông tin lỗi (HttpExceptionFilter)**: Toàn bộ lỗi nội bộ hệ thống trong môi trường Production được che giấu chi tiết ngăn kẻ tấn công phân tích điểm yếu (Scrubbing Stack-trace), đồng thời chuẩn hóa định dạng trả về dạng `{ success: false, message: ... }`.
3. **Mã hóa dữ liệu tại chỗ (AES-256-GCM)**: Dùng thuật toán tiên tiến nhất `aes-256-gcm` (Authenticated Encryption) mã hóa số tài khoản ngân hàng thụ hưởng, khóa bí mật trước khi ghi xuống đĩa cơ sở dữ liệu thông qua lớp `EncryptionUtil`.
4. **Ngăn chặn XSS và Bảo vệ Headers (Helmet)**: Thiết lập cấu hình bảo vệ tiêu chuẩn chống tiêm mã độc vào browser và định vị chính sách tải nội dung nghiêm ngặt (Content-Security-Policy).
5. **Giới hạn tấn công DDOS (Rate-limiting)**: Sử dụng Token bucket phân phối bởi `Throttler` bảo vệ tối đa 100 requests/phút cho các API thông thường và siết chặt 10 requests/phút cho các cổng nhạy cảm như Đăng nhập, Rút quỹ ngân hàng.
6. **Nguyên tắc quản trị "Bốn-Mắt" (Principle of Four-Eyes)**: Trên tệp nghiệp vụ Giao dịch tài chính, hệ thống kiên quyết khóa quyền tự phê duyệt của người đề xuất để ngăn chặn các gian lận rút ruột danh mục tài sản nội bộ.

---

## 🚀 3. Sắp Đặt & Khởi Chạy Nhanh (Quick Start)

Cách tối ưu nhất để đưa toàn bộ cụm tài nguyên lên chạy là thông qua **Docker-Compose**:

### Cách 1: Chạy toàn bộ hạ tầng qua Docker Compose (Khuyên dùng)
Chỉ cần chạy lệnh duy nhất dưới thư mục `/nestjs-backend`:

```bash
docker-compose up --build -d
```

Lệnh trên sẽ:
- Dựng một container **PostgreSQL** có đính kèm ổ đĩa bền vững (volumes) để lưu trữ.
- Dựng một container **Redis** thiết lập bảo vệ mật khẩu để quản trị truy cập.
- Tải, cấu hình và khởi chạy ứng dụng **NestJS** kết hợp quy trình chờ cơ sở dữ liệu sẵn sàng hoàn thành (Healthy-checks).
- **Ứng dụng tự động chạy hạt mầm di chuyển dữ liệu (Seeding) khởi tạo tài khoản quản trị khi tải xong!**

---

### Cách 2: Triển khai cài đặt thủ công (Manual Setup)

Nếu bạn muốn cấu hình chạy trực tiếp trên môi trường máy nội bộ để debug:

#### 1. Sắp đặt cấu hình môi trường
Sao chép tệp môi trường mẫu và điền thông số thực tế:
```bash
cp .env.example .env
```

#### 2. Cài đặt các gói phụ thuộc
```bash
npm install
```

#### 3. Chạy di chuyển cấu trúc bảng (TypeORM Migration)
```bash
npm run migration:run
```

#### 4. Kích hoạt nạp hạt giống dữ liệu mặc định (Database Seeding)
```bash
npm run seed
```

#### 5. Khởi chạy máy chủ phát triển (Development)
```bash
npm run start:dev
```
*Máy chủ NestJS sẽ khởi động trên cổng: `http://localhost:3001`.*
*Bạn có thể xem cổng tài liệu tích hợp mở OpenAPI tại: `http://localhost:3001/swagger`.*

---

## 🧪 4. Thực Thi Tập Lệnh Kiểm Thử (Testing Suits)

Mã nguồn đi kèm các kịch bản kiểm thử tích hợp sâu bảo vệ chất lượng logic nghiệp vụ:

* **Chạy Unit-tests cho lõi xác thực (Auth service logic)**:
  ```bash
  npm run test
  ```
* **Chạy kiểm thử hiệu năng phủ kín (Coverage)**:
  ```bash
  npm run test:cov
  ```

---

## 📑 5. Chỉ Mục REST API & Phân Quyền Vận Hành (Permissions Matrix)

Dưới đây là bảng liệt kê danh sách các API Core được tích hợp sẵn, đi kèm mã khẳng định phân quyền cần có để thực hiện:

| Mô-đun | Phương thức | Endpoint | Mô tả chi tiết | Quyền yêu cầu (RBAC Scopes) |
| :--- | :---: | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/v1/auth/login` | Đăng nhập tài khoản (Kiểm tra DB/LDAP) | *Public* |
| **Auth** | `POST` | `/api/v1/auth/refresh` | Làm mới và cấp lại Access Token | *Public* |
| **Auth** | `POST` | `/api/v1/auth/change-password` | Thay đổi mật khẩu người dùng cá nhân | *Yêu cầu Token* |
| **User** | `GET` | `/api/v1/users` | Lấy danh sách toàn bộ nhân sự | `user:read` |
| **User** | `POST` | `/api/v1/users` | Khởi tạo tài khoản nhân sự mới | `user:create` |
| **User** | `GET` | `/api/v1/users/:id/permissions` | Xem quyền tích hợp thực tế của user | `user:read` |
| **Project** | `GET` | `/api/v1/projects` | Xem danh sách các Quỹ ủy thác | `project:read` |
| **Project** | `POST` | `/api/v1/projects` | Tạo danh mục Quỹ đầu tư mới | `project:create` |
| **Project** | `POST` | `/api/v1/projects/:id/assign` | Phân bổ cán bộ vận hành dự án | `project:assign` |
| **Risk** | `GET` | `/api/v1/risk/dashboard` | Thống kê đo lường rủi ro (VaR, DSCR, LTV) | `risk:read` |
| **Risk** | `GET` | `/api/v1/risk/exposure-matrix` | Tính toán ma trận tập trung danh mục | `risk:read` |
| **Risk** | `POST` | `/api/v1/risk/simulate` | Cuộc giả lập khủng hoảng (Stress Test) | `risk:simulate` |
| **Transaction** | `POST` | `/api/v1/transactions` | Đề xuất giao dịch lên sổ chờ phê duyệt | `transaction:create` |
| **Transaction** | `POST` | `/api/v1/transactions/:id/approve` | Phê duyệt giao dịch tài chính (4-Mắt) | `transaction:approve` |
| **Banking** | `GET` | `/api/v1/banking/balance` | Dõi hỏi số dư liên kết ngân hàng thời gian thực | `banking:read` |
| **Banking** | `POST` | `/api/v1/banking/transfer` | Thực thi lệnh chuyển khoản lớn ngân hàng | `banking:transfer` |
| **Audit** | `GET` | `/api/v1/audit` | Xem dấu chân hoạt động phân trang | `audit:read` |
| **Audit** | `GET` | `/api/v1/audit/export` | Kết xuất tệp báo cáo tuân thủ CSV | `audit:export` |
| **Health** | `GET` | `/api/v1/health` | Kiểm tra trạng thái máy chủ & DB kết nối | *Public* |

---

## 📬 6. Tích Hợp Postman Workspace

Bạn có thể tìm thấy tệp cấu hình **Postman Complete Workspace Collection** được phân phối trực tiếp tại tệp cục bộ `/nestjs-backend/postman_collection.json`. 

Để thực hiện tích hợp:
1. Mở ứng dụng **Postman**.
2. Chọn **File -> Import** và chọn đường dẫn đến `/nestjs-backend/postman_collection.json`.
3. Sửa đổi thuộc tính biến toàn cục (Variables) để cập nhật `access_token` được phản hồi từ cuộc đăng nhập `/auth/login` để lấy quyền chạy cho tất cả các kiểm tra tiếp theo!

---

## ⚙️ 7. Triển Khai Môi Trường Production (Production Deployment)

Trong môi trường Cluster thực tế, chúng ta không dùng tính năng Live-reload (Code mounts) mà đóng gói toàn bộ mã nguồn đã biên dịch vào Docker image dạng Multi-stage siêu nhẹ và cân bằng tải đứng sau cổng bảo mật **Nginx**.

### Bước 1: Khởi tạo các cặp chứng chỉ TLS cho Nginx
Trước khi khởi động Docker Compose Production, bạn cần chuẩn bị chứng chỉ SSL cho miền thương hiệu (ví dụ: `assethub.local` hoặc wildcard của bạn) đặt trong thư mục `./certs/nginx/`:

```bash
mkdir -p certs/nginx

# Tạo chứng chỉ Self-Signed phục vụ mục đích kiểm định local nhanh:
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout certs/nginx/assethub.key \
  -out certs/nginx/assethub.crt \
  -subj "/C=VN/ST=HCM/L=District1/O=AssetHub/CN=assethub.local"
```

### Bước 2: Khởi động hệ thống Production
```bash
# Thực hiện build Container local và đưa toàn cụm lên chạy ngầm
docker-compose -f docker-compose.prod.yml up --build -d
```

### Ưu điểm thiết lập bảo mật tại `nginx.conf`:
- **Chỉ TLS 1.3**: Loại bỏ các phiên bản TLS < 1.3 để ngăn chặn các cuộc tấn công bẻ khóa hạ cấp (Downgrade attacks).
- **Hạn chế tần suất truy cập (Rate Limit)**: Tránh bị rà quét brute-force nhờ rào chắn giới hạn tối đa 30 requests/giây từ một địa chỉ IP duy nhất.
- **Che giấu thông tin Nginx (server_tokens off)**: Không phản hồi version của proxy tránh việc bị tin tặc đối soát CVEs khai thác.

---

## 💳 8. Tích Hợp API Core Banking Đích Thực (Core Banking mTLS Setup)

Để thực hiện chuyển và đối soát dòng tiền tự động giữa các quỹ doanh nghiệp, hệ thống tích hợp sâu với ngân hàng lõi của đối tác liên kết thông qua cổng xác minh **Mutual TLS (mTLS)** và chữ ký số ký trên gói Payload gửi đi:

```text
               +----------------------+  (1) mTLS Handshake (Client Cert)  +------------------------+
               |                      |----------------------------------->|                        |
               |  Asset Hub Backend   |                                    |   Core Banking API     |
               |   (NestJS Server)    |  (2) Signs JSON payload with RSA   |  (Napas 24/7 Gateway)  |
               |                      |----------------------------------->|                        |
               +----------------------+                                    +------------------------+
```

### Bước 1: Các biến môi trường cần thiết lập (Cơ chế nạp):
Bạn cần đưa các thông số sau vào file `.env` hoặc hệ thống quản trị biến môi trường của Cluster:

| Biến Môi Trường | Kiểu Dữ Liệu | Ví dụ Giá trị Thực Tế | Ý nghĩa chức năng |
| :--- | :--- | :--- | :--- |
| `BANK_API_URL` | URL | `https://api.vcb.com.vn/v1/payments` | Địa chỉ API Endpoint thực tế do ngân hàng cấp |
| `BANK_API_KEY` | Plaintext API | `vcb_corporate_assethub_9921_key` | Mã API Client ID xác thực do ngân hàng định danh |
| `BANK_CLIENT_CERT_PATH` | Path | `/app/certs/bank_client_cert.pem` | Chứng chỉ Client X.509 dùng cho mTLS handshake |
| `BANK_CLIENT_KEY_PATH` | Path | `/app/certs/bank_client_private_key.pem` | Khóa riêng tư tương ứng của Client dùng để ký mTLS |
| `BANK_SERVER_CA_PATH` | Path | `/app/certs/bank_server_ca.pem` | Chứng chỉ CA của ngân hàng dùng để xác thực an toàn cổng nhận tin |
| `BANK_SIGN_PRIVATE_KEY_PATH`| Path | `/app/certs/assethub_sign_private_key.pem` | Khóa RSA Private Key dùng để ký số nội dung JSON |

**Mẹo triển khai**: Bạn chỉ cần đặt các tệp chứng chỉ vào thư mục `./certs/banking/` trên host. Docker system sẽ tự động mount chúng ở chế độ chỉ đọc `ro` (Read-Only) vào bên trong container tại `/app/certs` khớp hoàn toàn với các biến đường dẫn trên đính kèm trong `docker-compose.prod.yml`.

### Bước 2: Cơ chế ký số và Độc lập chống dội tin (Anti-Replay Attack)
Nhấp chuột gửi lệnh API trong `BankingService` sẽ tự động:
1. Tạo một timestamp ISO dạng UTC.
2. Nối chuỗi quy chuẩn (Canonicalization string): `[TIMESTAMP]|[BODY_JSON]`.
3. Ký số trên chuỗi này bằng giải thuật mật mã hóa khóa công khai **RSA-SHA256**.
4. Truyền chữ ký thu về vào tiêu đề Header `X-Signature`, timestamp vào `X-Timestamp`, và một khóa định danh duy nhất chống dội trùng lặp giao dịch thông qua `X-Request-Id` (UUID). Ngân hàng sẽ sử dụng Public Key đã đăng ký trước của AssetHub để xác nhận tính toàn vẹn.

---

## 📊 9. Hệ Thống Giám Sát Hiệu Năng Telemetry (Prometheus & Grafana)

Để nhận diện sớm nghẽn mạch, trễ DB (Latency) hoặc các lỗi rò rỉ bộ nhớ (OOM/Memory leaks), hệ thống tích hợp sẵn luồng xuất chỉ số hệ thống:

```text
+-----------------------+                    +------------------------+                    +------------------------+
|   NestJS Application  |                    |    Prometheus Server   |                    |    Grafana Telemetry   |
| (Exposing at /metrics)|<-------------------|  (Harvesting metrics   |<-------------------| (Visual dashboard room) |
+-----------------------+     Scrape HTTP    |    every 15 seconds)   |     Query PromQL   |    Exposed on :3002    |
                                             +------------------------+                    +------------------------+
```

### Bước 1: Khởi động cụm giám sát
Hạ tầng telemetry nằm độc lập trong file config phụ nhằm tối ưu tài nguyên cho node chính:

```bash
docker-compose -f docker-compose.monitoring.yml up -d
```

### Bước 2: Khám phá các Metrics mặc định
Truy cập các địa chỉ sau trên máy chủ monitor của bạn:
- **Prometheus Core Engine**: `http://localhost:9090` (Để viết truy vấn nhanh dạng PromQL)
- **Grafana Workspace**: `http://localhost:3002` (Tài khoản mặc định: `admin`, mật mật khẩu khởi tạo: `GrafanaTelemSecret2026!`)

### Bước 3: Tích hợp Datasource Tự Động
Grafana đã được cấu hình tự lấy thông số từ Prometheus thông qua tệp cấu hình Provisioning tự động đặt tại `/nestjs-backend/grafana/provisioning/datasources/prometheus.yaml`. **Không cần thao tác bấm chuột cấu hình database thủ công!**

### Các Dashboard khuyên dùng để giám sát hệ thống (import qua mã ID):
- **NodeJS runtime & Express (NestJS)**: ID Dashboard `11159` hoặc `16523`
- **PostgreSQL Database Engine**: ID Dashboard `9628` (Cung cấp chi tiết số lượng kết nối kết toán, IOPS đĩa, dung lượng bộ đệm cache-hit ratio)

---

## 💾 10. Chiến Lược Sao Lưu & Khôi Phục Thảm Họa (Disaster Recovery)

Sao lưu bền vững tự động là chìa khóa sống còn của bất kỳ hệ thống tài chính nào. `scripts/backup.sh` được thiết kế để giải quyết bài toán này.

### Bước 1: Cơ chế vận hành của script backup
Tập lệnh sẽ thực thi:
1. Đóng băng và trích xuất cấu trúc dữ liệu thô (Hot database schema + values) của PostgreSQL sang tệp `.sql` bằng `pg_dump`.
2. Gom tệp, nén toàn bộ thư mục `/uploads` thủ công thông qua `tar.gz`.
3. Sử dụng giải thuật mã hóa **AES-256** của **GPG (GNU Privacy Guard)** mã hóa kín 2 tệp trên nhằm bảo vệ an toàn ngay cả khi bị rò rỉ tệp sao lưu ra ngoài Internet.
4. Di dời bản sao lưu sang vùng đĩa mạng mount **NFS** an toàn hoặc đẩy trực tiếp lên đám mây **AWS S3 Bucket**.
5. Kích hoạt dọn dẹp (Housekeeping) xoá các bản sao lưu cũ quá **30 ngày** để giải phóng dung lượng đĩa.

### Bước 2: Thiết lập tự động hóa qua System Cron
Để kịch bản chạy định kỳ 01 giờ sáng mỗi ngày, hãy thêm dòng sau vào Crontab của máy chủ chạy hệ thống:

```bash
# Mở trình soạn thảo cron của hệ thống
crontab -e

# Đóng góp cấu hình và ghi lại:
0 1 * * * /app/scripts/backup.sh >> /var/log/assethub/backup.log 2>&1
```

---

### Bước 3: Thủ tục khôi phục thảm họa (Restore Procedures)

Nếu hệ thống gặp thảm họa xóa sạch dữ liệu, thực hiện quy trình sau để phục hồi trạng thái sổ sách gần nhất:

#### 1. Giải mã hóa các tệp Backup bằng GPG:
Để giải mã, bạn cần cung cấp đúng khóa Passphrase đã dùng để cấu hình mã hóa trước đó:

```bash
# Giải mã cơ sở dữ liệu
gpg --batch --yes --passphrase "CorporateAssetHubSecretKeyPass99!247" \
  -d -o restored_db.sql /var/backups/assethub/db_assethub_prod_20260529_xxxxxx.sql.gpg

# Giải mã tài liệu uploads
gpg --batch --yes --passphrase "CorporateAssetHubSecretKeyPass99!247" \
  -d -o restored_uploads.tar.gz /var/backups/assethub/uploads_20260529_xxxxxx.tar.gz.gpg
```

#### 2. Phục hồi cơ sở dữ liệu PostgreSQL:
Dọn dẹp tạo lại lược đồ hoặc ghi dè trực tiếp tệp SQL đã giải mã vào database:

```bash
# Đăng nhập dọn dẹp database cũ
docker exec -it assethub_postgres_prod psql -U assethub_admin -d postgres -c "DROP DATABASE assethub_prod;"
docker exec -it assethub_postgres_prod psql -U assethub_admin -d postgres -c "CREATE DATABASE assethub_prod;"

# Đổ dữ liệu khôi phục vào hệ thống
docker exec -i assethub_postgres_prod psql -U assethub_admin -d assethub_prod < restored_db.sql
```

#### 3. Khôi phục thư mục tài liệu uploads:
```bash
# Giải nén đưa dữ liệu trở lại thư mục upload
mkdir -p /app/uploads
tar -xzf restored_uploads.tar.gz -C /app/uploads/
```

Tất cả đã sẵn sàng giúp hệ thống vận hành tự động, chống đỡ biến cố và tuân thủ các quy tắc pháp lý tài chính ngân hàng số 1!
