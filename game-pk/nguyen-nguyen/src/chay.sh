# Dựng lại manh.js và khung xương từ ảnh mẫu mau.png (áo quần dạng 1 lấy từ mau_dang1.png, dạng 3 từ mau_dang3.png). Chạy trong thư mục src: bash chay.sh  (cần numpy, scipy, pillow)
set -e; for f in luoi tach va ao_moi3 dong_goi khung; do python3 -X utf8 $f.py; done
python3 -X utf8 chan_dung.py
rm -rf __pycache__ parts.pkl [!m]*.png m[123].png; (cd ../.. && python3 -X utf8 dau/build.py)
