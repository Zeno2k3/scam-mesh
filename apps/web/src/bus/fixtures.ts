import type { DemoFixtures } from '@scam-mesh/core';

/**
 * Hashed + masked forms of the fake demo callers X and W and of the extra statistics seed (see
 * packages/core/src/seed.ts), computed with ILLUSTRATIVE_PEPPER from local.ts. Kept as literals so the raw numbers,
 * accounts and links do not ship in the built web assets. fixtures.test.ts fails if they drift from the seed or the
 * pepper: regenerate them with demoFixtures().
 */
export const DEMO_FIXTURES: DemoFixtures = {
  X: { type: 'phone', hash: 'dc61efcbceb8c27333d9e49bbb98275fab272e71283f1946692d5207f9ab56c7', masked: '09x xxx x001' },
  W: { type: 'phone', hash: 'cc67d11ae56f56d2d1093305aec8fe7c34fd993bb44cee144a1e178a09dd5f4f', masked: '09x xxx x002' },
  seeded: [
    { prepared: { type: 'url', hash: '3e4c683684b6b99c76d3b5557ff2af30c459046b6a7190dc098f96c0c49d206d', masked: 'khuyen-mai-vcb.example' }, scenarioId: 'IMPERSONATE_BANK', reporters: 6, hoursAgo: 1, evidence: [{channel:'SMS',when:'TODAY',signs:['SUSPICIOUS_LINK','FAKE_IDENTITY'],excerpt:'Quý khách được tặng điểm thưởng, bấm [LINK] để nhận trước hôm nay.',attachments:1},{channel:'SMS',when:'TODAY',signs:['SUSPICIOUS_LINK','ASKED_OTP'],loss:'NONE'}] },
    { prepared: { type: 'bank', hash: 'a73757fbb2c84fcadfbdb2254b66b81f95d31ac53ff2953f1131369b41d0b7cf', masked: 'xxxx4455' }, scenarioId: 'ONLINE_SHOPPING', reporters: 5, hoursAgo: 2, evidence: [{channel:'SOCIAL',when:'WEEK',loss:'LT_1M',signs:['TOO_GOOD_OFFER','ASKED_DEPOSIT'],excerpt:'Giá rẻ hơn thị trường, yêu cầu đặt cọc 30% rồi chặn liên lạc.',attachments:2},{channel:'MESSAGING',when:'WEEK',loss:'M1_10',signs:['ASKED_DEPOSIT']}] },
    { prepared: { type: 'phone', hash: 'd00a6bbf43bc49a2c8f273c254cbb1b85390a6460a398e352c32f449311551ed', masked: '09x xxx x101' }, scenarioId: 'INVESTMENT', reporters: 4, hoursAgo: 5, evidence: [{channel:'MESSAGING',when:'TODAY',signs:['TOO_GOOD_OFFER','URGENT_TRANSFER'],excerpt:'Mời vào nhóm đầu tư, cam kết lãi 5% mỗi ngày, nạp tối thiểu trong hôm nay.'}] },
    { prepared: { type: 'phone', hash: '8ce38c816a0926c44d4a3e647b39b23196487f882a14c42c468ea049fcc41aa9', masked: '09x xxx x303' }, scenarioId: 'TASK_JOB', reporters: 3, hoursAgo: 9, evidence: [{channel:'MESSAGING',when:'WEEK',loss:'M1_10',signs:['ASKED_DEPOSIT','TOO_GOOD_OFFER'],attachments:1}] },
    { prepared: { type: 'bank', hash: '7111e248d08a3911cf635ea79624c0440ca6f5318f40b26051ed98a91e962b7b', masked: 'xxxx8899' }, scenarioId: 'INVESTMENT', reporters: 3, hoursAgo: 7, evidence: [{channel:'WEBSITE',when:'WEEK',loss:'M10_100',signs:['URGENT_TRANSFER'],excerpt:'Nền tảng báo "nạp thêm để mở khóa rút tiền".'}] },
    { prepared: { type: 'url', hash: 'b24f800398689e2229f5448985fdca159a63f38bbe87bfa1795428f464eb0fb7', masked: 'dau-tu-sieu-loi-nhuan.example' }, scenarioId: 'INVESTMENT', reporters: 3, hoursAgo: 12, evidence: [{channel:'WEBSITE',when:'OLDER',signs:['TOO_GOOD_OFFER']}] },
    { prepared: { type: 'phone', hash: 'de7be51d2d781de97064975a0d0de411c4fc0d4867dbf5b3ccdf9b2cd0ac4c17', masked: '09x xxx x606' }, scenarioId: 'IMPERSONATE_BANK', reporters: 2, hoursAgo: 20, evidence: [] },
    { prepared: { type: 'url', hash: '294de1a28e749435e7c24aed896213461b5652533f5ad90fbcfa0ea3296c614c', masked: 'viec-nhe-luong-cao.example' }, scenarioId: 'TASK_JOB', reporters: 2, hoursAgo: 15, evidence: [] },
    { prepared: { type: 'bank', hash: '6788963f68f1bec717a3f4d346bb2537d21194906b4ee74730e7de7646280210', masked: 'xxxx3000' }, scenarioId: 'TASK_JOB', reporters: 1, hoursAgo: 30, evidence: [] },
  ],
};
