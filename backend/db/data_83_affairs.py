"""Complete 83 Affairs (83 Vụ) of Ngọc Hạp Thông Thư and curated Base Auspicious Days."""

from __future__ import annotations

from typing import Any, Dict, List, Set, Tuple

from backend.engine.lunar_solar import CAN, CHI, sexagenary_index_from_indices

AFFAIR_CATEGORIES: List[Dict[str, Any]] = [
    {
        "id": 1,
        "code": "te_tu",
        "name": "Tế tự – Cầu phúc – Nhậm chức",
        "description": "Các nghi lễ cúng bái, cầu phúc, xuất hành, nhậm chức và học hành.",
        "sort_order": 1,
    },
    {
        "id": 2,
        "code": "hon_nhan",
        "name": "Hôn nhân – Gia đạo – Nhân sự",
        "description": "Dạm ngõ, ăn hỏi, cưới gả, kê giường, tuyển dụng và sinh hoạt gia đình.",
        "sort_order": 2,
    },
    {
        "id": 3,
        "code": "xay_dung",
        "name": "Xây dựng – Động thổ – Nhập trạch",
        "description": "Động thổ, đổ móng, cất nóc, làm bếp, sửa nhà và chuyển về nhà mới.",
        "sort_order": 3,
    },
    {
        "id": 4,
        "code": "kinh_doanh",
        "name": "Kinh doanh – Tài chính – Hợp đồng",
        "description": "Khai trương, ký hợp đồng, giao dịch bất động sản, nạp tài và hùn vốn.",
        "sort_order": 4,
    },
    {
        "id": 5,
        "code": "doi_song",
        "name": "Phương tiện – Y tế – Đời sống",
        "description": "Mua xe ô tô/xe máy, khám chữa bệnh, mua sắm nội thất và thiết bị.",
        "sort_order": 5,
    },
    {
        "id": 6,
        "code": "nong_lam",
        "name": "Nông lâm – Chăn nuôi – Thủy sản",
        "description": "Gieo trồng, thu hoạch, khai hoang, mua con giống và đào ao thả cá.",
        "sort_order": 6,
    },
    {
        "id": 7,
        "code": "tang_su",
        "name": "Tang sự – Âm phần – Cải táng",
        "description": "Nhập liệm, di quan, an táng, cải táng bốc mộ và xây sửa phần mộ.",
        "sort_order": 7,
    },
]

# Tuple format:
# (order_index, category_id, classic_name, modern_name, keywords, ritual_group_code, is_common, caution_notes, base_profile_key)
_AFFAIRS_RAW: List[Tuple[int, int, str, str, str, str, bool, str, str]] = [
    # Nhóm 1: Tế tự – Cầu phúc – Tâm linh (Vụ 1–10)
    (1, 1, "Tế tự bách thần", "Cúng lễ, tạ ơn, lễ Phật đầu năm", "cúng bái, tế lễ, tạ lễ, chùa chiền", "te_tu_cau_phuc", True, "Tránh ngày Sát Chủ, Thụ Tử và Trực Phá.", "te_tu_hoang_dao"),
    (2, 1, "Cầu phúc cầu tự", "Cầu bình an, cầu con, cầu gia đạo yên ổn", "cầu tự, cầu an, cầu phúc, dâng hương", "te_tu_cau_phuc", False, "Ưu tiên ngày có Thiên Hỷ, Thiên Đức, Ích Hậu.", "te_tu_cau_phuc"),
    (3, 1, "Thượng biểu dâng sớ", "Trình đơn từ, làm thủ tục hành chính quan trọng", "dâng sớ, nộp hồ sơ, xin giấy phép", "te_tu_cau_phuc", False, "Chọn ngày Thiên Đức, Nguyệt Đức, tránh ngày Chu Tước.", "te_tu_hoang_dao"),
    (4, 1, "Thụ phong tước vị", "Nhận quyết định bổ nhiệm, thăng chức", "thăng chức, bổ nhiệm, nhận bằng khen", "xuat_hanh_nham_chuc", False, "Hợp ngày Trực Khai, Trực Thành, có Lộc Khố.", "quan_chuc_xuat_hanh"),
    (5, 1, "Hội họp thân hữu", "Tổ chức tiệc mừng, họp mặt gia đình, tân gia", "tiệc mừng, tân gia, liên hoan, họp mặt", "te_tu_cau_phuc", False, "Tránh ngày Cô Thần, Quả Tú, Trực Phá.", "hon_nhan_hy_su"),
    (6, 1, "Xuất hành đi xa", "Xuất hành du lịch, công tác xa, xuất ngoại", "xuất hành, đi xa, bay nước ngoài, công tác", "xuat_hanh_nham_chuc", True, "Rất cần xem hướng Hỷ Thần, Tài Thần và tránh Hạc Thần.", "quan_chuc_xuat_hanh"),
    (7, 1, "Thượng quan phó nhậm", "Nhậm chức mới, ngày đầu đi làm công ty mới", "nhậm chức, nhận việc mới, onboard", "xuat_hanh_nham_chuc", True, "Ưu tiên ngày có Thiên Mã, Thiên Đức, Trực Khai hoặc Trực Định.", "quan_chuc_xuat_hanh"),
    (8, 1, "Lâm chính thân dân", "Ra mắt ban điều hành, nhận bàn giao quản lý", "ra mắt, bàn giao, quản lý, tiếp nhận", "xuat_hanh_nham_chuc", False, "Tránh ngày Quan Phù, Bạch Hổ, Thụ Tử.", "quan_chuc_xuat_hanh"),
    (9, 1, "Tập học kỹ nghệ", "Nhập học, khai giảng, bắt đầu khóa học nghề", "nhập học, khai giảng, học nghề, thi cử", "te_tu_cau_phuc", False, "Hợp sao Khuê, Tỉnh, Bích, Trực Thành.", "te_tu_hoang_dao"),
    (10, 1, "Quan sái trai tiếu", "Lập đàn cầu an, giải hạn, cúng sao", "giải hạn, cầu an, lập đàn, sám hối", "te_tu_cau_phuc", False, "Hợp ngày Thiên Giải, Nguyệt Đức, Trực Trừ.", "te_tu_hoang_dao"),

    # Nhóm 2: Hôn nhân – Nhân sự – Gia đạo (Vụ 11–21)
    (11, 2, "Giá thú", "Tổ chức lễ cưới, rước dâu, thành hôn", "cưới hỏi, rước dâu, thành hôn, kết hôn", "hon_nhan_cuoi_ga", True, "Bắt buộc xét hợp tuổi cô dâu chú rể; kỵ Tam Nương, Nguyệt Kỵ, Cô Thần, Quả Tú.", "hon_nhan_hy_su"),
    (12, 2, "Nạp thái vấn danh", "Lễ dạm ngõ, ăn hỏi, đính hôn", "dạm ngõ, ăn hỏi, đính hôn, nạp tài cưới", "hon_nhan_cuoi_ga", True, "Chọn ngày Bất Tương, Thiên Hỷ, tránh ngày Sát Chủ và Trực Phá.", "hon_nhan_hy_su"),
    (13, 2, "Nạp tế", "Lễ đón rể, nhập gia bên ngoại", "đón rể, ở rể, lễ nạp tế", "hon_nhan_cuoi_ga", False, "Áp dụng tương đồng nguyên tắc Giá thú.", "hon_nhan_hy_su"),
    (14, 2, "Quy ninh", "Lễ lại mặt nhà gái sau ngày cưới", "lại mặt, về thăm nhà ngoại", "hon_nhan_cuoi_ga", False, "Tránh ngày xung tuổi hai vợ chồng và ngày Tứ Tuyệt.", "hon_nhan_hy_su"),
    (15, 2, "Phân gia", "Chia tài sản gia đình, tách hộ khẩu ra ở riêng", "phân gia, chia tài sản, tách hộ, ra riêng", "te_tu_cau_phuc", False, "Ưu tiên ngày Trực Bình, Trực Định, tránh ngày Đại Hao.", "xay_dung_an_on"),
    (16, 2, "Thu nhận nhân sự", "Tuyển dụng người giúp việc, ký hợp đồng nhân sự chủ chốt", "tuyển dụng, nhận nhân viên, người giúp việc", "kinh_doanh_giao_dich", False, "Hợp ngày Trực Chấp, Trực Thành, tránh ngày Kiếp Sát.", "kinh_doanh_tai_loc"),
    (17, 2, "An sàng", "Kê giường cưới, đặt hoặc đổi vị trí giường ngủ", "kê giường, đặt giường cưới, phòng ngủ", "hon_nhan_cuoi_ga", True, "Kiêng ngày Thân, ngày xung tuổi vợ chồng, tránh Cô Thần/Quả Tú.", "hon_nhan_hy_su"),
    (18, 2, "Hợp trướng", "May rèm màn phòng tân hôn, trang trí phòng cưới", "rèm cửa, phòng cưới, hợp trướng", "hon_nhan_cuoi_ga", False, "Hợp ngày Thiên Hỷ, Trực Mãn, Trực Thành.", "hon_nhan_hy_su"),
    (19, 2, "Quan kê", "Lễ trưởng thành, chúc thọ người cao tuổi", "chúc thọ, lễ trưởng thành, mừng thọ", "te_tu_cau_phuc", False, "Hợp ngày Ích Hậu, Thiên Đức, Trực Mãn.", "te_tu_cau_phuc"),
    (20, 2, "Cắt tóc trẻ nhỏ", "Cúng đầy tháng, thôi nôi, cắt tóc máu cho bé", "đầy tháng, thôi nôi, cắt tóc cho bé", "te_tu_cau_phuc", False, "Tránh ngày Đinh, ngày xung tuổi cha mẹ và bé.", "te_tu_cau_phuc"),
    (21, 2, "Giải trừ tẩy uế", "Xông nhà tẩy uế, dọn dẹp thanh lọc không gian", "xông nhà, tẩy uế, giải trừ", "te_tu_cau_phuc", False, "Rất hợp Trực Trừ, Thiên Giải, tránh ngày Trùng Tang.", "giai_tru_sua_chua"),

    # Nhóm 3: Xây dựng – Động thổ – Kiến trúc (Vụ 22–45)
    (22, 3, "Tu tạo động thổ", "Động thổ khởi công xây nhà mới", "động thổ, làm nhà, khởi công xây dựng", "xay_dung_dong_tho", True, "Cần kiểm tra Tam Tai, Kim Lâu, Hoang Ốc (hoặc mượn tuổi); kỵ Thổ Phủ, Sát Chủ.", "xay_dung_khoi_cong"),
    (23, 3, "Khởi cơ định tảng", "Đổ móng nhà, ép cọc, đặt viên đá đầu tiên", "đổ móng, ép cọc, định tảng", "xay_dung_dong_tho", False, "Kỵ ngày Thổ Phủ, Trực Kiến, Trực Phá.", "xay_dung_khoi_cong"),
    (24, 3, "Thượng trụ dựng cột", "Dựng cột nhà, lên khung bê tông cốt thép", "dựng cột, lên khung, thượng trụ", "xay_dung_dong_tho", False, "Ưu tiên ngày Kim, Mộc vượng và Hoàng Đạo.", "xay_dung_khoi_cong"),
    (25, 3, "Thượng lương cất nóc", "Lễ cất nóc, đổ mái tầng thượng", "cất nóc, đổ mái, thượng lương", "xay_dung_dong_tho", True, "Kỵ sao Nguy, sao Chủy, Trực Nguy và ngày mưa bão xung tuổi.", "xay_dung_khoi_cong"),
    (26, 3, "Cái ốc lợp mái", "Lợp ngói, bắn mái tôn, hoàn thiện mái nhà", "lợp nhà, lợp ngói, làm mái", "xay_dung_dong_tho", False, "Tránh ngày Hỏa vượng quá mức và Trực Phá.", "xay_dung_an_on"),
    (27, 3, "Nê bích tu tường", "Trát tường, sơn nhà, cải tạo nội ngoại thất", "sơn nhà, trát tường, sửa sang nhà cửa", "xay_dung_dong_tho", False, "Hợp Trực Bình, Trực Trừ, Trực Thành.", "giai_tru_sua_chua"),
    (28, 3, "An môn trổ cửa", "Lắp đặt cửa chính, cổng ra vào", "lắp cửa, trổ cửa, làm cổng", "xay_dung_dong_tho", False, "Chú ý hướng cửa hợp Bát Trạch và ngày Trực Khai.", "xay_dung_an_on"),
    (29, 3, "Tác táo đặt bếp", "Xây bếp, lắp đặt tủ bếp và bếp nấu mới", "đặt bếp, sửa bếp, tác táo", "xay_dung_nhap_trach", True, "Rất kỵ ngày Bính/Đinh xung tuổi gia chủ hoặc ngày Thổ Phủ; đặt bếp tọa hung hướng cát.", "xay_dung_an_on"),
    (30, 3, "Nhập trạch", "Lễ về nhà mới, chung cư mới", "nhập trạch, về nhà mới, tân gia", "xay_dung_nhap_trach", True, "Ưu tiên ngày có Sinh Khí, Thiên Đức, Trực Thành/Mãn/Khai.", "xay_dung_an_on"),
    (31, 3, "Di đồ chuyển chỗ", "Chuyển nhà thuê, chuyển văn phòng làm việc", "chuyển nhà, chuyển văn phòng, dời chỗ", "xay_dung_nhap_trach", True, "Tránh ngày Trực Chấp, Trực Bế và ngày xung tuổi người đứng đầu.", "xay_dung_an_on"),
    (32, 3, "Tu tạo thương khố", "Xây dựng nhà kho, nhà xưởng sản xuất", "xây kho, nhà xưởng, bến bãi", "xay_dung_dong_tho", False, "Hợp ngày Lộc Khố, Trực Thành, Trực Thu.", "xay_dung_khoi_cong"),
    (33, 3, "Tác lẫm đóng kệ", "Đóng tủ kệ, kho chứa hàng, tủ hồ sơ", "đóng tủ, làm kho chứa, kệ hàng", "xay_dung_dong_tho", False, "Tránh ngày Đại Hao, Tiểu Hao.", "xay_dung_an_on"),
    (34, 3, "Phá ốc hoại viên", "Phá dỡ nhà cũ, giải phóng mặt bằng", "phá dỡ nhà cũ, giải tỏa, đập tường", "giai_tru_sua_chua", False, "Lại rất hợp Trực Phá, Trực Trừ để bỏ cái cũ.", "giai_tru_sua_chua"),
    (35, 3, "Bình trị đạo đồ", "San lấp mặt bằng, làm sân vườn, trải đường ngõ", "san nền, làm sân, làm đường", "xay_dung_dong_tho", False, "Hợp Trực Bình, tránh ngày Thổ Phủ.", "xay_dung_khoi_cong"),
    (36, 3, "Tu trúc đê phòng", "Xây tường rào, kè móng, gia cố chống sạt lở", "xây tường rào, làm bờ kè, chống thấm", "xay_dung_dong_tho", False, "Hợp Trực Chấp, Trực Bế, Trực Thành.", "xay_dung_an_on"),
    (37, 3, "Khai cừ xuyên tỉnh", "Đào giếng, khoan giếng, lắp hệ thống cấp nước", "đào giếng, khoan giếng, lắp ống nước", "xay_dung_dong_tho", False, "Hợp ngày hành Thủy/Kim, sao Tỉnh, Cơ, Bích.", "thuy_loi_khai_thong"),
    (38, 3, "Tuẫn câu khơi thông", "Nạo vét, khơi thông hệ thống cống rãnh thoát nước", "thoát nước, cống rãnh, nạo vét", "giai_tru_sua_chua", False, "Hợp Trực Trừ, Trực Khai.", "thuy_loi_khai_thong"),
    (39, 3, "An đối thạch", "Lắp đặt dây chuyền máy móc, thiết bị sản xuất", "lắp máy móc, thiết bị, dây chuyền", "xay_dung_dong_tho", False, "Hợp ngày Trực Định, Trực Thành, tránh Kiếp Sát.", "xay_dung_an_on"),
    (40, 3, "Lập khoán đất đai", "Ký kết giấy tờ đất đai, sang tên sổ đỏ", "sổ đỏ, sang tên, hợp đồng nhà đất", "kinh_doanh_giao_dich", True, "Ưu tiên Trực Định, Trực Thành, tránh Sát Chủ, Đại Hao.", "kinh_doanh_tai_loc"),
    (41, 3, "Tu tạo từ đường", "Xây dựng, trùng tu nhà thờ họ, đình chùa", "nhà thờ họ, từ đường, đình chùa", "xay_dung_dong_tho", False, "Rất cần ngày Thiên Đức, Nguyệt Đức, Hoàng Đạo lớn.", "xay_dung_khoi_cong"),
    (42, 3, "An vị bàn thờ", "Lập bàn thờ gia tiên, bàn thờ Thần Tài, khai quang", "bàn thờ, Thần Tài, bốc bát hương, khai quang", "xay_dung_nhap_trach", True, "Tránh ngày Sát Chủ, Tam Nương, Trùng Tang; ưu tiên Thiên Đức.", "te_tu_hoang_dao"),
    (43, 3, "Tạo kiều làm cổng", "Bắc cầu, làm cổng chào, lối vào dự án", "bắc cầu, làm cổng, lối đi", "xay_dung_dong_tho", False, "Hợp Trực Khai, Trực Thành, tránh sao Nguy.", "xay_dung_khoi_cong"),
    (44, 3, "Xây công trình phụ", "Xây nhà vệ sinh, bể phốt, công trình phụ trợ", "nhà vệ sinh, bể phốt, công trình phụ", "giai_tru_sua_chua", False, "Chọn ngày Trực Trừ hoặc ngày Bình thường để tránh xung bàn thờ.", "giai_tru_sua_chua"),
    (45, 3, "Định hướng phân kim", "Đo đạc địa chính, lập hồ sơ phong thủy khu đất", "đo đạc, phân kim, xem đất", "xay_dung_dong_tho", False, "Hợp Trực Định, Trực Bình, sao Trương, Tất.", "xay_dung_khoi_cong"),

    # Nhóm 4: Kinh doanh – Tài chính – Hợp đồng (Vụ 46–57)
    (46, 4, "Khai thị khai trương", "Khai trương cửa hàng, văn phòng, doanh nghiệp", "khai trương, mở cửa hàng, mở công ty", "kinh_doanh_giao_dich", True, "Rất cần Trực Khai/Thành/Mãn, Lộc Khố, Thiên Hỷ; kỵ Đại Hao, Nguyệt Kỵ.", "kinh_doanh_tai_loc"),
    (47, 4, "Lập khế giao dịch", "Ký kết hợp đồng kinh tế, thỏa thuận thương mại", "ký hợp đồng, giao dịch, ký kết", "kinh_doanh_giao_dich", True, "Ưu tiên Trực Định, Trực Thành, sao Thất, Phòng, Trương.", "kinh_doanh_tai_loc"),
    (48, 4, "Nạp tài thu quỹ", "Gửi tiết kiệm, thu tiền lớn, nhập quỹ tài chính", "nạp tài, gửi tiết kiệm, thu tiền, nhập quỹ", "kinh_doanh_giao_dich", True, "Hợp Trực Thu, Trực Mãn, Lộc Khố; tuyệt đối tránh Đại Hao.", "kinh_doanh_tai_loc"),
    (49, 4, "Khai thương xuất hóa", "Mở kho xuất lô hàng đầu tiên, mở bán sản phẩm", "xuất kho, mở bán, giao hàng lớn", "kinh_doanh_giao_dich", False, "Hợp Trực Khai, Trực Thành, Thiên Mã.", "kinh_doanh_tai_loc"),
    (50, 4, "Cầu tài mưu sự", "Đầu tư dự án, gọi vốn, khởi nghiệp kinh doanh", "đầu tư, khởi nghiệp, gọi vốn, cầu tài", "kinh_doanh_giao_dich", False, "Tránh Kiếp Sát, Đại Hao, Tam Nương.", "kinh_doanh_tai_loc"),
    (51, 4, "Thu hồi công nợ", "Đòi nợ, tất toán công nợ, thanh lý khoản vay", "đòi nợ, thu hồi nợ, tất toán", "kinh_doanh_giao_dich", False, "Hợp Trực Thu, Trực Chấp, tránh ngày Thiên Hình.", "kinh_doanh_tai_loc"),
    (52, 4, "Giải ngân cho vay", "Cho vay vốn, giải ngân tín dụng, cấp ngân sách", "giải ngân, cho vay, cấp vốn", "kinh_doanh_giao_dich", False, "Tránh ngày Đại Hao, Tiểu Hao và Sát Chủ.", "kinh_doanh_tai_loc"),
    (53, 4, "Mua bán bất động sản", "Đặt cọc, công chứng mua nhà đất, căn hộ", "mua nhà, mua đất, đặt cọc, công chứng", "kinh_doanh_giao_dich", True, "Hợp ngày Thổ/Kim sinh tài, Trực Thành, Định, Thu.", "kinh_doanh_tai_loc"),
    (54, 4, "Treo bảng hiệu", "Lắp đặt biển hiệu, logo mặt tiền công ty", "bảng hiệu, biển quảng cáo, treo logo", "kinh_doanh_giao_dich", False, "Hợp Trực Khai, Trực Thành, tránh ngày Chu Tước.", "kinh_doanh_tai_loc"),
    (55, 4, "Ra mắt sản phẩm", "Sự kiện ra mắt sản phẩm mới, hội chợ thương mại", "ra mắt, sự kiện, hội chợ, marketing", "kinh_doanh_giao_dich", False, "Hợp Thiên Hỷ, Trực Khai, sao Vĩ, Trương.", "kinh_doanh_tai_loc"),
    (56, 4, "Kiểm kê quyết toán", "Kiểm toán, khóa sổ, tổng kết tài chính", "kiểm kê, quyết toán, khóa sổ", "kinh_doanh_giao_dich", False, "Hợp Trực Thu, Trực Bình, Trực Định.", "kinh_doanh_tai_loc"),
    (57, 4, "Hợp tác hùn vốn", "Ký kết cổ đông, góp vốn mở rộng kinh doanh", "góp vốn, cổ đông, hợp tác kinh doanh", "kinh_doanh_giao_dich", False, "Nên thẩm định thêm Tương Hợp tuổi các cổ đông chính.", "kinh_doanh_tai_loc"),

    # Nhóm 5: Phương tiện – Y tế – Đời sống (Vụ 58–66)
    (58, 5, "Tạo xa kiệu", "Mua xe ô tô, xe máy, lễ nhận bàn giao xe mới", "mua xe, ô tô, xe máy, nhận xe", "mua_xe_xuat_hanh", True, "Ưu tiên ngày có Thiên Mã, Trực Khai/Thành, tránh Lục Xung tuổi chủ xe.", "quan_chuc_xuat_hanh"),
    (59, 5, "Tạo chu thuyền", "Đóng tàu thuyền, hạ thủy phương tiện đường thủy", "đóng tàu, hạ thủy, mua thuyền", "mua_xe_xuat_hanh", False, "Kỵ sao Nguy, sao Đê, Trực Nguy.", "thuy_loi_khai_thong"),
    (60, 5, "Tài y cắt may", "May lễ phục, mở tiệm may, ra mắt bộ sưu tập", "may mặc, lễ phục, thời trang", "kinh_doanh_giao_dich", False, "Hợp ngày Trực Mãn, Trực Thành.", "hon_nhan_hy_su"),
    (61, 5, "Cầu y trị bệnh", "Khám chữa bệnh, nhập viện, phẫu thuật, thẩm mỹ", "khám bệnh, phẫu thuật, thẩm mỹ, chữa bệnh", "y_te_suc_khoe", True, "Rất hợp Trực Trừ, Thiên Giải; tránh ngày xung bản mệnh.", "giai_tru_sua_chua"),
    (62, 5, "Hợp thuốc dưỡng sinh", "Bắt đầu liệu trình điều trị, uống thuốc bổ, dưỡng sinh", "bốc thuốc, điều trị, dưỡng sinh", "y_te_suc_khoe", False, "Hợp Trực Trừ, Trực Bình, Thiên Giải.", "giai_tru_sua_chua"),
    (63, 5, "Châm cứu trị liệu", "Châm cứu, vật lý trị liệu, phục hồi chức năng", "châm cứu, trị liệu, phục hồi", "y_te_suc_khoe", False, "Tránh ngày Bạch Hổ và ngày Trực Nguy.", "giai_tru_sua_chua"),
    (64, 5, "Mua sắm nội thất", "Mua đồ gia dụng, thiết bị điện tử giá trị lớn", "nội thất, điện máy, đồ gia dụng", "xay_dung_nhap_trach", False, "Hợp Trực Mãn, Trực Thành, Trực Thu.", "xay_dung_an_on"),
    (65, 5, "Lắp điện năng lượng", "Đấu nối hệ thống điện, điện mặt trời, máy phát", "điện mặt trời, đấu điện, kỹ thuật", "xay_dung_dong_tho", False, "Hợp ngày hành Hỏa/Mộc tương sinh, Trực Thành.", "xay_dung_an_on"),
    (66, 5, "Khởi công công ích", "Làm công trình công cộng, đường sá, trường học", "công trình công cộng, từ thiện, cầu đường", "xay_dung_dong_tho", False, "Ưu tiên ngày Thiên Đức, Nguyệt Đức, Sinh Khí.", "xay_dung_khoi_cong"),

    # Nhóm 6: Nông lâm – Chăn nuôi – Thủy sản (Vụ 67–76)
    (67, 6, "Chủng thực gieo hạt", "Gieo hạt giống, trồng cây xanh, làm vườn", "trồng cây, gieo hạt, làm vườn, bonsai", "nong_lam_chan_nuoi", False, "Hợp ngày Sinh Khí, Trực Chấp, Trực Khai, sao Đẩu, Tỉnh.", "nong_lam_sinh_soi"),
    (68, 6, "Khai hoang mở trang trại", "Phát quang khai khẩn đất lập trang trại, nhà vườn", "khai hoang, trang trại, nhà vườn", "nong_lam_chan_nuoi", False, "Tránh ngày Thổ Phủ, Sát Chủ.", "nong_lam_sinh_soi"),
    (69, 6, "Nạp biểu thu hoạch", "Thu hoạch mùa màng, nhập thóc lúa nông sản vào kho", "thu hoạch, gặt hái, nhập kho nông sản", "nong_lam_chan_nuoi", False, "Rất hợp Trực Thu, Trực Mãn, sao Vị, Đẩu.", "nong_lam_sinh_soi"),
    (70, 6, "Nhập sơn đốn gỗ", "Khai thác gỗ, tre nứa, nguyên vật liệu xây dựng", "đốn gỗ, khai thác lâm sản, vật liệu", "nong_lam_chan_nuoi", False, "Hợp Trực Phạt/Trừ, tránh ngày Sát Chủ.", "nong_lam_sinh_soi"),
    (71, 6, "Nạp súc mua giống", "Mua vật nuôi giống, nhận nuôi thú cưng", "mua thú cưng, con giống, chăn nuôi", "nong_lam_chan_nuoi", False, "Hợp Trực Bình, Trực Thành, sao Vị.", "nong_lam_sinh_soi"),
    (72, 6, "Tác chuồng trại", "Xây dựng chuồng trại chăn nuôi, nhà lưới nông nghiệp", "chuồng trại, nhà kính, nông nghiệp", "nong_lam_chan_nuoi", False, "Tránh ngày Ngưu Sát và Thổ Phủ.", "nong_lam_sinh_soi"),
    (73, 6, "Đào ao nuôi thủy sản", "Đào ao hồ, cải tạo đầm nuôi trồng thủy sản", "đào ao, làm hồ cá, nuôi tôm cá", "nong_lam_chan_nuoi", False, "Hợp ngày hành Thủy/Kim, sao Cơ, Tỉnh, Bích.", "thuy_loi_khai_thong"),
    (74, 6, "Thả cá xuống giống", "Thả cá giống, xuống giống thủy hải sản vụ mới", "thả cá, cá koi, xuống giống thủy sản", "nong_lam_chan_nuoi", False, "Hợp Sinh Khí, Trực Khai, Trực Bình.", "thuy_loi_khai_thong"),
    (75, 6, "Chế biến ủ men", "Làm mắm, ủ rượu, chế biến thực phẩm truyền thống", "ủ rượu, làm mắm, chế biến", "nong_lam_chan_nuoi", False, "Hợp Trực Mãn, Trực Thành.", "nong_lam_sinh_soi"),
    (76, 6, "Trừ sâu diệt mối", "Phun trừ sâu bệnh, diệt mối mọt bảo vệ công trình", "diệt mối, trừ sâu, khử trùng", "giai_tru_sua_chua", False, "Hợp Trực Trừ, Trực Phá.", "giai_tru_sua_chua"),

    # Nhóm 7: Tang sự – Âm phần – Cải táng (Vụ 77–83)
    (77, 7, "Nhập liệm", "Nghi thức khâm liệm nhập quan", "nhập liệm, khâm liệm, tang lễ", "tang_su_cai_tang", False, "Tuyệt đối tránh giờ/ngày Trùng Tang, Trùng Phục.", "tang_su_minh_phe"),
    (78, 7, "Thành phục phát tang", "Lễ phát tang, mặc tang phục", "phát tang, thành phục", "tang_su_cai_tang", False, "Xét kỹ tuổi người mất và trưởng nam để tránh trùng.", "tang_su_minh_phe"),
    (79, 7, "Di cữu đưa tang", "Lễ động quan, di quan đưa tang ra nơi an nghỉ", "di quan, đưa tang, động quan", "tang_su_cai_tang", False, "Tránh ngày Sát Chủ Âm, Trùng Tang và giờ xung người đứng tang.", "tang_su_minh_phe"),
    (80, 7, "An táng hạ huyệt", "Chôn cất, hạ huyệt an nghỉ", "an táng, hạ huyệt, chôn cất", "tang_su_cai_tang", True, "Ưu tiên ngày Minh Phệ (Canh Ngọ, Nhâm Thân, Quý Dậu...); đại kỵ Trùng Tang.", "tang_su_minh_phe"),
    (81, 7, "Khải toản cải táng", "Bốc mộ, sang cát, cải táng phần mộ", "cải táng, bốc mộ, sang cát", "tang_su_cai_tang", True, "Thường tiến hành cuối thu – đầu đông; tránh Trùng Tang, Thụ Tử, Tam Nương.", "tang_su_minh_phe"),
    (82, 7, "Tu mộ lập bia", "Xây sửa phần mộ, dựng bia mộ gia tiên", "sửa mộ, xây mộ, lập bia", "tang_su_cai_tang", False, "Hợp Trực Thành, Trực Bế, sao Bích, Tất.", "tang_su_minh_phe"),
    (83, 7, "Trừ phục xả tang", "Lễ mãn tang, bỏ tang phục, giỗ hết", "xả tang, mãn tang, giỗ hết", "tang_su_cai_tang", False, "Hợp Trực Trừ, Trực Bình, sao Quỷ, Bích.", "tang_su_minh_phe"),
]

# Base Sexagenary Day profiles derived from Ngọc Hạp Thông Thư principles
_PROFILE_CAN_CHI: Dict[str, List[str]] = {
    "te_tu_hoang_dao": [
        "Giáp Tý", "Ất Sửu", "Đinh Mão", "Mậu Thìn", "Canh Ngọ", "Tân Mùi",
        "Giáp Tuất", "Ất Hợi", "Bính Tý", "Đinh Sửu", "Kỷ Mão", "Nhâm Ngọ",
        "Giáp Thân", "Ất Dậu", "Mậu Tý", "Kỷ Sửu", "Canh Dần", "Nhâm Thìn",
        "Giáp Ngọ", "Ất Mùi", "Mậu Tuất", "Kỷ Hợi", "Canh Tý", "Quý Mão",
    ],
    "te_tu_cau_phuc": [
        "Giáp Tý", "Ất Sửu", "Bính Dần", "Đinh Mão", "Kỷ Tỵ", "Canh Ngọ",
        "Nhâm Thân", "Quý Dậu", "Giáp Tuất", "Ất Hợi", "Bính Tý", "Mậu Dần",
        "Kỷ Mão", "Nhâm Ngọ", "Giáp Thân", "Ất Dậu", "Mậu Tý", "Canh Dần",
        "Giáp Ngọ", "Ất Mùi", "Bính Thân", "Đinh Dậu", "Kỷ Hợi", "Quý Mão",
    ],
    "quan_chuc_xuat_hanh": [
        "Giáp Tý", "Ất Sửu", "Bính Dần", "Đinh Mão", "Canh Ngọ", "Tân Mùi",
        "Nhâm Thân", "Giáp Tuất", "Ất Hợi", "Bính Tý", "Mậu Dần", "Kỷ Mão",
        "Canh Thìn", "Nhâm Ngọ", "Giáp Thân", "Ất Dậu", "Đinh Hợi", "Mậu Tý",
        "Canh Dần", "Nhâm Thìn", "Giáp Ngọ", "Bính Thân", "Kỷ Hợi", "Quý Mão",
    ],
    "hon_nhan_hy_su": [
        "Giáp Tý", "Ất Sửu", "Bính Dần", "Đinh Mão", "Kỷ Tỵ", "Canh Ngọ",
        "Tân Mùi", "Giáp Tuất", "Ất Hợi", "Bính Tý", "Mậu Dần", "Kỷ Mão",
        "Nhâm Ngọ", "Quý Mùi", "Giáp Thân", "Ất Dậu", "Mậu Tý", "Kỷ Sửu",
        "Canh Dần", "Nhâm Thìn", "Ất Mùi", "Bính Thân", "Đinh Dậu", "Quý Mão",
    ],
    "xay_dung_khoi_cong": [
        "Giáp Tý", "Ất Sửu", "Bính Dần", "Đinh Mão", "Kỷ Tỵ", "Canh Ngọ",
        "Tân Mùi", "Giáp Tuất", "Ất Hợi", "Bính Tý", "Đinh Sửu", "Mậu Dần",
        "Canh Thìn", "Nhâm Ngọ", "Giáp Thân", "Ất Dậu", "Đinh Hợi", "Mậu Tý",
        "Kỷ Sửu", "Canh Dần", "Nhâm Thìn", "Giáp Ngọ", "Ất Mùi", "Kỷ Hợi",
    ],
    "xay_dung_an_on": [
        "Giáp Tý", "Ất Sửu", "Đinh Mão", "Mậu Thìn", "Kỷ Tỵ", "Canh Ngọ",
        "Tân Mùi", "Giáp Tuất", "Ất Hợi", "Đinh Sửu", "Kỷ Mão", "Canh Thìn",
        "Nhâm Ngọ", "Quý Mùi", "Giáp Thân", "Ất Dậu", "Mậu Tý", "Kỷ Sửu",
        "Canh Dần", "Giáp Ngọ", "Ất Mùi", "Mậu Tuất", "Kỷ Hợi", "Nhâm Dần",
    ],
    "giai_tru_sua_chua": [
        "Ất Sửu", "Bính Dần", "Đinh Mão", "Mậu Thìn", "Canh Ngọ", "Tân Mùi",
        "Quý Dậu", "Ất Hợi", "Bính Tý", "Đinh Sửu", "Kỷ Mão", "Tân Tỵ",
        "Nhâm Ngọ", "Giáp Thân", "Ất Dậu", "Mậu Tý", "Kỷ Sửu", "Tân Mão",
        "Quý Tỵ", "Ất Mùi", "Đinh Dậu", "Canh Tý", "Tân Sửu", "Quý Mão",
    ],
    "kinh_doanh_tai_loc": [
        "Giáp Tý", "Ất Sửu", "Bính Dần", "Đinh Mão", "Kỷ Tỵ", "Canh Ngọ",
        "Tân Mùi", "Nhâm Thân", "Giáp Tuất", "Ất Hợi", "Bính Tý", "Kỷ Mão",
        "Canh Thìn", "Nhâm Ngọ", "Giáp Thân", "Ất Dậu", "Đinh Hợi", "Mậu Tý",
        "Kỷ Sửu", "Canh Dần", "Nhâm Thìn", "Giáp Ngọ", "Bính Thân", "Quý Mão",
    ],
    "thuy_loi_khai_thong": [
        "Giáp Tý", "Ất Sửu", "Mậu Thìn", "Nhâm Thân", "Quý Dậu", "Ất Hợi",
        "Bính Tý", "Đinh Sửu", "Canh Thìn", "Tân Tỵ", "Nhâm Ngọ", "Giáp Thân",
        "Ất Dậu", "Bính Tuất", "Đinh Hợi", "Nhâm Thìn", "Quý Tỵ", "Giáp Ngọ",
        "Bính Thân", "Đinh Dậu", "Canh Tý", "Nhâm Dần", "Quý Mão", "Giáp Thìn",
    ],
    "nong_lam_sinh_soi": [
        "Giáp Tý", "Ất Sửu", "Bính Dần", "Đinh Mão", "Mậu Thìn", "Canh Ngọ",
        "Tân Mùi", "Giáp Tuất", "Ất Hợi", "Bính Tý", "Đinh Sửu", "Mậu Dần",
        "Kỷ Mão", "Nhâm Ngọ", "Quý Mùi", "Giáp Thân", "Mậu Tý", "Kỷ Sửu",
        "Canh Dần", "Tân Mão", "Giáp Ngọ", "Ất Mùi", "Kỷ Hợi", "Quý Mão",
    ],
    "tang_su_minh_phe": [
        "Giáp Tý", "Ất Sửu", "Đinh Mão", "Canh Ngọ", "Tân Mùi", "Nhâm Thân",
        "Quý Dậu", "Ất Hợi", "Bính Tý", "Đinh Sửu", "Kỷ Mão", "Tân Tỵ",
        "Nhâm Ngọ", "Giáp Thân", "Ất Dậu", "Đinh Hợi", "Canh Dần", "Tân Mão",
        "Quý Tỵ", "Bính Thân", "Đinh Dậu", "Kỷ Dậu", "Canh Tý", "Tân Sửu",
    ],
}

_CAN_CHI_TO_ID: Dict[str, int] = {
    f"{CAN[idx % 10]} {CHI[idx % 12]}": idx for idx in range(60)
}


def build_affairs_83() -> List[Dict[str, Any]]:
    """Return structured records for all 83 affairs."""
    rows: List[Dict[str, Any]] = []
    for (
        order_index,
        category_id,
        classic_name,
        modern_name,
        keywords,
        ritual_group_code,
        is_common,
        caution_notes,
        _,
    ) in _AFFAIRS_RAW:
        rows.append(
            {
                "id": order_index,
                "order_index": order_index,
                "category_id": category_id,
                "classic_name": classic_name,
                "modern_name": modern_name,
                "keywords": keywords,
                "description": f"Vụ số {order_index} trong Ngọc Hạp Thông Thư: {classic_name} ({modern_name}).",
                "ritual_group_code": ritual_group_code,
                "is_common": is_common,
                "caution_notes": caution_notes,
            }
        )
    return rows


def build_affair_base_days() -> List[Dict[str, Any]]:
    """Build curated base auspicious Hoa Giáp mappings for every one of the 83 affairs."""
    mappings: List[Dict[str, Any]] = []
    for row in _AFFAIRS_RAW:
        order_index = row[0]
        profile_key = row[8]
        base_list = _PROFILE_CAN_CHI[profile_key]
        seen: Set[int] = set()
        for rank, cc_name in enumerate(base_list):
            sex_id = _CAN_CHI_TO_ID[cc_name]
            if sex_id in seen:
                continue
            seen.add(sex_id)
            weight = 1.2 if rank < 8 else 1.0
            mappings.append(
                {
                    "affair_id": order_index,
                    "sexagenary_id": sex_id,
                    "priority_weight": weight,
                    "note": (
                        "Ngày đại cát căn bản bậc nhất"
                        if rank < 8
                        else "Ngày tốt căn bản theo Ngọc Hạp"
                    ),
                }
            )
    return mappings
