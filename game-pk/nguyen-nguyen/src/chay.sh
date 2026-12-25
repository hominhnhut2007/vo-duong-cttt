# Dựng lại manh.js và khung xương từ ảnh mẫu mau.png (dạng 1: áo quần lấy từ mau_dang1.png). Chạy trong thư mục src: bash chay.sh  (cần numpy, scipy, pillow)
set -e; for f in luoi tach va cat_manh ao_moi dong_goi khung; do python3 -X utf8 $f.py; done
rm -rf __pycache__ parts.pkl [!m]*.png m[123].png; (cd ../.. && python3 -X utf8 dau/build.py)
