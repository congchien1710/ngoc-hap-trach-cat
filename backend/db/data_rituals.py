"""Traditional Vietnamese ritual checklists and prayer texts (Văn khấn) by affair group."""

from __future__ import annotations

from typing import Any, Dict, List

RITUAL_GUIDES_DATA: List[Dict[str, Any]] = [
    {
        "group_code": "te_tu_cau_phuc",
        "title": "Nghi lễ Tế tự, Cầu phúc, An vị & Gia đạo",
        "offerings_checklist": [
            {"item": "Hương thơm (nhang sạch)", "quantity": "1 bó", "note": "Thắp số lẻ 1 hoặc 3 nén"},
            {"item": "Hoa tươi (cúc vàng hoặc hoa huệ)", "quantity": "1 bình", "note": "Chọn hoa tươi, nụ hé"},
            {"item": "Mâm ngũ quả theo mùa", "quantity": "1 đĩa", "note": "Rửa sạch, bày trang nghiêm"},
            {"item": "Trầu cau têm cánh phượng", "quantity": "1 đĩa", "note": "3 hoặc 5 lá trầu + quả cau"},
            {"item": "Nước sạch, trà khô & rượu trắng", "quantity": "3 chén", "note": "Dâng thanh tịnh"},
            {"item": "Xôi gấc hoặc bánh chưng, lễ mặn/chay tùy tâm", "quantity": "1 mâm", "note": "Thành tâm là cốt yếu"},
        ],
        "prayer_text": (
            "Nam mô A Di Đà Phật! (3 lần)\n"
            "Kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.\n"
            "Kính lạy ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần.\n"
            "Kính lạy Tổ tiên nội ngoại họ ... (họ gia chủ).\n"
            "Tín chủ con là: ... Tuổi: ... Ngụ tại: ...\n"
            "Hôm nay là ngày ... tháng ... năm ... (Âm lịch), tiết ..., tín chủ con thành tâm sửa biện hương hoa lễ vật, "
            "kính cẩn dâng lên trước án thực hiện việc ... (nêu tên đại sự).\n"
            "Kính xin chư vị Tôn thần và Gia tiên chứng giám lòng thành, phù hộ độ trì cho bản gia vạn sự hanh thông, "
            "gia đạo bình an, sở cầu như ý, sở nguyện tòng tâm.\n"
            "Nam mô A Di Đà Phật! (3 lần)"
        ),
        "execution_tips": [
            "Ăn mặc chỉnh tề, giữ tâm thế thanh tịnh trước khi hành lễ 15 phút.",
            "Thực hiện đúng khung Giờ Hoàng Đạo đã lọc hợp tuổi gia chủ.",
            "Hóa vàng và hạ lễ sau khi hương cháy hết 2/3 tuần.",
        ],
    },
    {
        "group_code": "xay_dung_dong_tho",
        "title": "Nghi lễ Động thổ, Đổ móng, Dựng cột, Cất nóc",
        "offerings_checklist": [
            {"item": "Gà trống luộc nguyên con (chân vàng, mào đỏ)", "quantity": "1 con", "note": "Đặt quay đầu hướng tốt"},
            {"item": "Xôi gấc hoặc bánh chưng", "quantity": "1 đĩa lớn", "note": "Tượng trưng đủ đầy"},
            {"item": "Bộ Tam sên (thịt luộc, trứng vịt, tôm/cua)", "quantity": "1 bộ", "note": "Dâng Thổ Công"},
            {"item": "Gạo, muối trắng, nước, rượu trắng", "quantity": "Mỗi thứ 1 hũ/chén", "note": "Rắc sau khi khấn"},
            {"item": "Hoa tươi, ngũ quả, trầu cau, vàng mã động thổ", "quantity": "1 bộ", "note": "Đủ 5 loại quả"},
            {"item": "Cuốc/xẻng mới sạch sẽ", "quantity": "1 chiếc", "note": "Dùng cuốc nhát đất đầu tiên"},
        ],
        "prayer_text": (
            "Nam mô A Di Đà Phật! (3 lần)\n"
            "Kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.\n"
            "Kính lạy Quan Đương niên Hành khiển, ngài Bản cảnh Thành hoàng, ngài Bản xứ Thần linh Thổ địa.\n"
            "Tín chủ con là: ... (nếu mượn tuổi thì đọc tên người được mượn tuổi) Ngụ tại: ...\n"
            "Hôm nay là ngày lành tháng tốt ... năm ..., tín chủ con thành tâm sắm lễ, quả cau lá trầu, hương hoa trà quả, "
            "thắp nén tâm hương dâng lên trước án, xin phép được khởi công động thổ / cất nóc công trình tại địa chỉ: ...\n"
            "Kính xin chư vị Thần linh giáng lâm chứng giám, độ cho công trình thi công thuận lợi, thợ thuyền bình an, "
            "nền móng vững chãi, gia trạch hưng vượng dài lâu.\n"
            "Tín chủ con lễ bạc tâm thành, cúi xin được phù hộ độ trì.\n"
            "Nam mô A Di Đà Phật! (3 lần)"
        ),
        "execution_tips": [
            "Nếu gia chủ phạm Tam Tai / Kim Lâu / Hoang Ốc, người đứng khấn và cuốc nhát đầu tiên phải là người được Mượn Tuổi.",
            "Chủ nhà nên tạm lánh mặt khỏi khu vực làm lễ 15–30 phút trong lúc người mượn tuổi làm lễ động thổ.",
            "Chọn vị trí đào nhát đầu tiên theo hướng Cát lợi (Sinh Khí / Diên Niên / Hỷ Thần).",
        ],
    },
    {
        "group_code": "xay_dung_nhap_trach",
        "title": "Nghi lễ Nhập trạch, Về nhà mới, Đặt bếp",
        "offerings_checklist": [
            {"item": "Bếp than hoa hoặc bếp hồng ngoại đỏ lửa", "quantity": "1 bếp", "note": "Mang vào đầu tiên để giữ hỏa khí"},
            {"item": "Chiếu mới hoặc nệm gấp + Chổi mới", "quantity": "1 bộ", "note": "Chủ nhà tự tay mang vào"},
            {"item": "Hũ gạo, hũ muối, bình nước đầy", "quantity": "3 món", "note": "Tượng trưng no ấm sung túc"},
            {"item": "Mâm lễ mặn/chay + Xôi + Gà + Trầu cau", "quantity": "1 mâm", "note": "Dâng Thần linh và Gia tiên"},
            {"item": "Ấm đun nước siêu tốc và trà thơm", "quantity": "1 bộ", "note": "Đun sôi nước ngay giờ Hoàng Đạo"},
        ],
        "prayer_text": (
            "Nam mô A Di Đà Phật! (3 lần)\n"
            "Kính lạy chư vị Thần linh Thổ địa cai quản khu vực ...\n"
            "Kính lạy Gia tiên tiền tổ nội ngoại họ ...\n"
            "Tín chủ con là: ... cùng toàn thể gia quyến.\n"
            "Hôm nay ngày ... tháng ... năm ... (Âm lịch), gia đình chúng con chọn được ngày lành giờ tốt, "
            "xin phép làm lễ Nhập trạch dọn về ngôi nhà mới tại địa chỉ: ...\n"
            "Chúng con thành tâm dâng lễ vật, kính mời Thần linh cùng chư vị Hương linh Gia tiên về ngự tại gia đường mới, "
            "phù hộ cho gia đình an cư lạc nghiệp, sức khỏe dồi dào, tài lộc hanh thông, con cháu hòa thuận.\n"
            "Nam mô A Di Đà Phật! (3 lần)"
        ),
        "execution_tips": [
            "Gia chủ tự tay bưng bát hương và bài vị (nếu có) bước vào nhà trước, người thân mang các vật dụng may mắn theo sau.",
            "Đun một ấm nước sôi và mở toàn bộ cửa sổ, bật sáng đèn để kích hoạt dương khí.",
            "Đặt bếp hướng tốt theo Cung Phi gia chủ, tránh đối diện trực tiếp cửa chính hoặc nhà vệ sinh.",
        ],
    },
    {
        "group_code": "kinh_doanh_giao_dich",
        "title": "Nghi lễ Khai trương, Ký hợp đồng, Giao dịch BĐS & Nạp tài",
        "offerings_checklist": [
            {"item": "Lọ hoa đồng tiền hoặc hoa cúc vàng", "quantity": "1 bình", "note": "Màu sắc tươi sáng hút tài khí"},
            {"item": "Mâm ngũ quả + 1 đĩa xôi gấc + Gà/Heo quay", "quantity": "1 mâm", "note": "Tùy quy mô cửa hàng/doanh nghiệp"},
            {"item": "3 chén nước, 3 chén trà, 3 chén rượu", "quantity": "9 chén", "note": "Xếp ngay ngắn trước bàn lễ"},
            {"item": "Chè trôi nước hoặc bánh kẹo ngọt", "quantity": "3 hoặc 5 bát", "note": "Cầu công việc trôi chảy"},
            {"item": "Tiền vàng mã khai trương & 2 cây nến đỏ", "quantity": "1 bộ", "note": "Thắp suốt buổi lễ"},
        ],
        "prayer_text": (
            "Nam mô A Di Đà Phật! (3 lần)\n"
            "Kính lạy Quan Đương niên Hành khiển, ngài Bản cảnh Thành hoàng, ngài Thổ địa Phúc Đức Chính thần, "
            "ngài Tài Bạch Tinh Quân cùng chư vị Tôn thần cai quản khu vực ...\n"
            "Tín chủ con là: ... đại diện cho cơ sở kinh doanh / doanh nghiệp ...\n"
            "Hôm nay là ngày ... tháng ... năm ... (Âm lịch), nhằm giờ Hoàng Đạo tốt lành, "
            "chúng con thành tâm sửa biện lễ vật kính dâng chư vị Tôn thần xin làm lễ Khai trương / Ký kết giao dịch ...\n"
            "Kính xin các ngài chứng giám, phù trì cho việc buôn bán hanh thông, khách hàng tấp nập, đối tác tin cậy, "
            "tài lộc dồi dào, vạn sự cát tường.\n"
            "Nam mô A Di Đà Phật! (3 lần)"
        ),
        "execution_tips": [
            "Mời người có tuổi nằm trong danh sách 'Tuổi Mở Hàng' (Tam Hợp/Quý Nhân) đến mua hàng hoặc chúc mừng đầu tiên.",
            "Khi ký hợp đồng quan trọng, ưu tiên ngồi quay lưng hoặc hướng mặt về phía Tài Thần / Hỷ Thần.",
            "Giữ không khí vui vẻ, lời nói cát tường, tránh tranh cãi hoặc làm vỡ đồ đạc trong ngày khai trương.",
        ],
    },
    {
        "group_code": "hon_nhan_cuoi_ga",
        "title": "Nghi lễ Dạm ngõ, Ăn hỏi, Cưới gả & An sàng",
        "offerings_checklist": [
            {"item": "Trầu cau têm đẹp", "quantity": "105 quả hoặc theo lễ", "note": "Biểu tượng trăm năm gắn kết"},
            {"item": "Tráp trà, rượu, bánh cốm, bánh phu thê, mứt sen", "quantity": "5/7/9 tráp", "note": "Số lẻ tượng trưng sinh sôi"},
            {"item": "Hoa cưới, hoa tươi trang trí gia tiên", "quantity": "2 bình", "note": "Không dùng hoa héo hoặc hoa trắng tang"},
            {"item": "Nến Long Phụng (1 đôi)", "quantity": "2 cây", "note": "Thắp trong lễ gia tiên"},
            {"item": "Chăn ga gối mới (cho lễ An sàng)", "quantity": "1 bộ", "note": "Ưu tiên gam màu ấm, hỷ sự"},
        ],
        "prayer_text": (
            "Nam mô A Di Đà Phật! (3 lần)\n"
            "Kính lạy Gia tiên Tiền tổ nội ngoại hai họ ... và ...\n"
            "Hôm nay là ngày lành tháng tốt ... năm ..., gia đình chúng con thành tâm chuẩn bị lễ vật trầu cau trà rượu "
            "kính cáo trước bàn thờ Gia tiên về việc thành hôn / đính ước cho hai cháu là ... và ...\n"
            "Kính xin Ông Bà Tổ Tiên chứng giám, chúc phúc cho đôi trẻ trăm năm hạnh phúc, đồng tâm hiệp lực, "
            "gia đạo thuận hòa, con cháu thảo hiền.\n"
            "Nam mô A Di Đà Phật! (3 lần)"
        ),
        "execution_tips": [
            "Đón dâu / xuất phát đúng khung Giờ Hoàng Đạo đã kiểm tra tránh xung tuổi cô dâu, chú rể và tứ thân phụ mẫu.",
            "Người trải giường cưới (An sàng) nên là người phụ nữ phúc hậu, gia đình êm ấm, con cháu đầy đủ.",
            "Giữ hòa khí vui vẻ giữa hai họ trong mọi nghi thức.",
        ],
    },
    {
        "group_code": "xuat_hanh_nham_chuc",
        "title": "Nghi lễ Xuất hành, Nhậm chức & Nhận xe mới",
        "offerings_checklist": [
            {"item": "Hương thơm, hoa tươi, đĩa quả ngọt", "quantity": "1 bộ nhỏ", "note": "Thắp hương gia tiên trước khi đi"},
            {"item": "Nước lọc, muối gạo (khi cúng nhận xe mới)", "quantity": "1 phần", "note": "Khấn xin thượng lộ bình an"},
            {"item": "Vật phẩm phong thủy mang theo (hoặc đặt trong xe)", "quantity": "1 món", "note": "Hợp ngũ hành bản mệnh"},
        ],
        "prayer_text": (
            "Nam mô A Di Đà Phật! (3 lần)\n"
            "Kính lạy chư vị Thần linh Bản xứ cùng Gia tiên Tiền tổ.\n"
            "Con tên là: ... Tuổi: ...\n"
            "Hôm nay ngày ... tháng ... năm ... (Âm lịch), con chuẩn bị xuất hành / nhận chức vụ mới / nhận phương tiện mới.\n"
            "Kính xin chư vị Tôn thần và Gia tiên phù hộ cho con đi đến nơi về đến chốn, thượng lộ bình an, "
            "gặp nhiều quý nhân tương trợ, công việc thuận buồm xuôi gió.\n"
            "Nam mô A Di Đà Phật! (3 lần)"
        ),
        "execution_tips": [
            "Bước chân ra khỏi nhà đúng Giờ Hoàng Đạo và đi hướng Hỷ Thần / Tài Thần ít nhất 50–100m đầu tiên rồi mới rẽ lộ trình.",
            "Tuyệt đối tránh hướng Hạc Thần nếu Hạc Thần hạ giới trong ngày đó.",
            "Khi nhận xe mới, kiểm tra kỹ an toàn kỹ thuật trước khi làm lễ cúng xe.",
        ],
    },
    {
        "group_code": "mua_xe_xuat_hanh",
        "title": "Nghi lễ Mua xe ô tô / xe máy & Phương tiện",
        "offerings_checklist": [
            {"item": "Mâm hoa quả tươi, bánh kẹo, 3 ly nước/trà", "quantity": "1 mâm", "note": "Đặt trước đầu xe"},
            {"item": "Gà luộc hoặc đĩa xôi chè nhỏ", "quantity": "1 phần", "note": "Tùy tâm chủ xe"},
            {"item": "Giấy tiền vàng mã cúng xe + 1 bó nhang", "quantity": "1 bộ", "note": "Chú ý an toàn phòng cháy"},
        ],
        "prayer_text": (
            "Nam mô A Di Đà Phật! (3 lần)\n"
            "Kính lạy Thổ công, Thổ địa, Thần linh cai quản tại địa phương cùng Gia tiên Tiền tổ.\n"
            "Chủ xe là: ... Tuổi: ... Biển số xe (nếu có): ...\n"
            "Hôm nay ngày lành tháng tốt ... năm ..., con thành tâm sửa lễ cúng nhận xe mới, "
            "kính mong chư vị chứng giám, phù hộ cho xe vận hành bền bỉ, vạn dặm bình an, lái xe minh mẫn, tài lộc hanh thông.\n"
            "Nam mô A Di Đà Phật! (3 lần)"
        ),
        "execution_tips": [
            "Quay đầu xe ra hướng Hỷ Thần hoặc Tài Thần khi khởi hành chuyến đi đầu tiên.",
            "Tránh ngày Lục Xung trực tiếp với tuổi chủ xe.",
        ],
    },
    {
        "group_code": "y_te_suc_khoe",
        "title": "Nghi lễ Cầu an sức khỏe, Khám chữa bệnh",
        "offerings_checklist": [
            {"item": "Hương hoa thanh tịnh & trái cây tươi", "quantity": "1 đĩa", "note": "Làm lễ giản dị tại gia"},
            {"item": "Hồ sơ bệnh án & sự chuẩn bị tinh thần lạc quan", "quantity": "Đầy đủ", "note": "Kết hợp y học hiện đại"},
        ],
        "prayer_text": (
            "Nam mô Dược Sư Lưu Ly Quang Vương Phật! (3 lần)\n"
            "Kính lạy Gia tiên Tiền tổ cùng chư vị Thần linh.\n"
            "Tín chủ con là: ... Tuổi: ... Hôm nay ngày ... tháng ... năm ... (Âm lịch), "
            "con khởi sự đi khám chữa bệnh / thực hiện trị liệu sức khỏe.\n"
            "Kính xin ơn trên gia hộ cho gặp được thầy hay thuốc tốt, ca điều trị bình an, mau chóng bình phục khỏe mạnh.\n"
            "Nam mô Dược Sư Lưu Ly Quang Vương Phật! (3 lần)"
        ),
        "execution_tips": [
            "Ưu tiên xuất phát vào Giờ Hoàng Đạo buổi sáng có Thiên Giải / Trực Trừ.",
            "Luôn tuân thủ tuyệt đối phác đồ của bác sĩ chuyên khoa; phong thủy đóng vai trò trợ tâm an bình.",
        ],
    },
    {
        "group_code": "giai_tru_sua_chua",
        "title": "Nghi lễ Giải trừ, Tẩy uế, Sửa chữa & Phá dỡ cũ",
        "offerings_checklist": [
            {"item": "Hương, hoa, trà quả, trầu cau", "quantity": "1 mâm gọn", "note": "Thắp hương cáo yết Thổ Công"},
            {"item": "Bồ kết, vỏ bưởi, sả chanh hoặc trầm hương xông nhà", "quantity": "1 phần", "note": "Tẩy uế làm sạch không khí"},
        ],
        "prayer_text": (
            "Nam mô A Di Đà Phật! (3 lần)\n"
            "Kính lạy Ngài Bản cảnh Thành hoàng, Bản xứ Thổ địa, Táo phủ Thần quân.\n"
            "Tín chủ con là: ... Ngụ tại: ...\n"
            "Hôm nay ngày ... tháng ... năm ... (Âm lịch), chúng con xin phép tiến hành sửa chữa nhỏ / dọn dẹp tẩy uế "
            "nhằm giữ gìn gia trạch sạch sẽ, khang trang. Kính mong chư vị Tôn thần chứng giám và che chở cho mọi việc suôn sẻ.\n"
            "Nam mô A Di Đà Phật! (3 lần)"
        ),
        "execution_tips": [
            "Mở thông thoáng tất cả cửa khi xông nhà hoặc phá dỡ sửa chữa.",
            "Tránh động chạm đến khu vực bàn thờ nếu không phải lễ bao sái chuyên biệt.",
        ],
    },
    {
        "group_code": "nong_lam_chan_nuoi",
        "title": "Nghi lễ Khai hoang, Trồng trọt, Chăn nuôi & Thủy sản",
        "offerings_checklist": [
            {"item": "Hương hoa, trầu cau, bánh trái, nước sạch", "quantity": "1 bộ", "note": "Cúng Thổ Địa nơi đất đai trang trại"},
            {"item": "Hạt giống / cây giống / con giống khỏe mạnh", "quantity": "Đủ số lượng", "note": "Đặt ở hướng Sinh Khí"},
        ],
        "prayer_text": (
            "Nam mô A Di Đà Phật! (3 lần)\n"
            "Kính lạy Hoàng Thiên Hậu Thổ, ngài Thần Nông cùng Thổ địa cai quản khu đất ...\n"
            "Tín chủ con là: ... Hôm nay ngày lành tháng tốt ... năm ..., con làm lễ xuống giống / mở trang trại / thả giống mới.\n"
            "Kính xin đất trời mưa thuận gió hòa, cây cối tốt tươi, vật nuôi khỏe mạnh, mùa màng bội thu.\n"
            "Nam mô A Di Đà Phật! (3 lần)"
        ),
        "execution_tips": [
            "Chọn ngày có cát tinh Sinh Khí hoặc sao Tỉnh, Đẩu, Vị để đạt sinh trưởng tốt nhất.",
        ],
    },
    {
        "group_code": "tang_su_cai_tang",
        "title": "Nghi lễ Tang sự, An táng & Cải táng sang cát",
        "offerings_checklist": [
            {"item": "Hương, đèn nến, hoa cúc trắng/vàng, trầu cau", "quantity": "1 bộ", "note": "Trang nghiêm, tối giản"},
            {"item": "Mâm lễ mặn/chay cáo Thổ Thần Long Mạch nơi phần mộ", "quantity": "1 mâm", "note": "Cúng Thổ Địa trước khi động mộ"},
            {"item": "Giấy tiền vàng mã & nước ngũ vị hương", "quantity": "1 bộ", "note": "Dùng khi cải táng"},
        ],
        "prayer_text": (
            "Nam mô A Di Đà Phật! (3 lần)\n"
            "Kính lạy Hoàng Thiên Hậu Thổ, ngài Bản xứ Thổ địa, ngài Sơn Thần Long Mạch tại nghĩa trang / khu vực ...\n"
            "Hôm nay ngày ... tháng ... năm ... (Âm lịch), gia đình chúng con gồm ... xin thành tâm dâng lễ vật, "
            "cúi xin chư vị Tôn thần cho phép gia đình tiến hành nghi lễ an táng / cải táng / tu sửa phần mộ cho hương linh: ...\n"
            "Cầu mong hương linh được yên nghỉ nơi cát địa, phù hộ con cháu bình an mạnh khỏe.\n"
            "Nam mô A Di Đà Phật! (3 lần)"
        ),
        "execution_tips": [
            "Tuyệt đối kiểm tra tránh ngày Trùng Tang, Trùng Phục và giờ xung tuổi người mất / trưởng nam.",
            "Ưu tiên ngày Minh Phệ (Canh Ngọ, Nhâm Thân, Quý Dậu...) trong Ngọc Hạp Thông Thư.",
        ],
    },
]
