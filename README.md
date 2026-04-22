# Mini Food Ordering System - Buổi 5

Bài này bám theo yêu cầu Service-Based Architecture trong PDF: mỗi chức năng là 1 service riêng, giao tiếp REST API, frontend gọi API trực tiếp. fileciteturn0file0

## Cấu trúc
- `frontend/` - React + Vite + Axios
- `user-service/` - Spring Boot port 8081
- `food-service/` - Spring Boot port 8082
- `order-service/` - Spring Boot port 8083
- `payment-service/` - Spring Boot port 8084

## Chạy nhanh
### 1) Backend
Mỗi service chạy 1 terminal riêng:
```bash
cd user-service && mvn spring-boot:run
cd food-service && mvn spring-boot:run
cd order-service && mvn spring-boot:run
cd payment-service && mvn spring-boot:run
```

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```

## Nếu chạy cùng 1 máy
Frontend mặc định gọi:
- User: `http://localhost:8081`
- Food: `http://localhost:8082`
- Order: `http://localhost:8083`
- Payment: `http://localhost:8084`

## Nếu chạy LAN khác máy
Sửa file `frontend/src/config.js`:
```js
export const API = {
  USER: 'http://192.168.1.10:8081',
  FOOD: 'http://192.168.1.11:8082',
  ORDER: 'http://192.168.1.12:8083',
  PAYMENT: 'http://192.168.1.13:8084',
};
```

Sửa tiếp `application.properties` của `order-service` và `payment-service` để trỏ đúng IP thật.
