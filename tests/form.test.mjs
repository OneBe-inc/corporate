import {test} from 'node:test';import assert from 'node:assert/strict';import {validateDraft,readStored,isSuccess,contactPayload,inquiryTypes} from '../public/assets/form.mjs';
const valid={inquiryType:inquiryTypes[0],name:'確認 太郎',company:'OneBe',email:'test@example.com',topics:['Webサイト制作'],message:'サイト制作の相談です。',budget:'未定・相談したい',consent:true};
test('required fields, consent and topic are independently validated',()=>{assert.equal(validateDraft(valid).valid,true);const {errors}=validateDraft({});assert.deepEqual(Object.keys(errors),['name','email','inquiryType','message','consent']);assert.equal(validateDraft({...valid,topics:['unknown']}).valid,false);assert.equal(validateDraft({...valid,consent:false}).valid,false);});
test('normalize whitespace and preserve multiple topics and budget',()=>{const {data}=validateDraft({...valid,name:'  確認 太郎 ',topics:['Webサイト制作','OneBeレター','Webサイト制作'],budget:'相談内容に記載する'});assert.equal(data.name,'確認 太郎');assert.deepEqual(data.topics,['Webサイト制作','OneBeレター']);assert.equal(data.budget,'相談内容に記載する');});
test('draft expires after 24 hours; malformed storage does not crash',()=>{assert.equal(readStored('{'),null);assert.equal(readStored(JSON.stringify({savedAt:1,data:valid}),86400002),null);assert.deepEqual(readStored(JSON.stringify({savedAt:1000,data:valid}),2000).topics,valid.topics);});
test('provider must explicitly report success',()=>{assert.equal(isSuccess({success:false}),false);assert.equal(isSuccess({success:'false'}),false);assert.equal(isSuccess({message:'received'}),false);assert.equal(isSuccess({success:'true'}),true);});

test('inquiry type is required and sales proposals do not require or retain service topics',()=>{assert.equal(validateDraft({...valid,inquiryType:''}).valid,false);const result=validateDraft({...valid,inquiryType:inquiryTypes[2],topics:['名刺制作']});assert.equal(result.valid,true);assert.deepEqual(result.data.topics,[]);const payload=contactPayload(result.data);assert.equal(payload['お問い合わせ区分'],inquiryTypes[2]);assert.equal(payload['相談したいこと'],'該当なし');assert.equal(payload._subject,'【OneBe】営業・サービスのご提案');});
test('segmentation survives saved drafts and receipt payload; old drafts remain usable',()=>{const draft={...valid,topics:['名刺制作']};const restored=readStored(JSON.stringify({savedAt:1000,data:draft}),2000);assert.equal(restored.inquiryType,inquiryTypes[0]);assert.ok(contactPayload(restored)._subject.includes('名刺制作'));const {inquiryType,...legacy}=valid;assert.equal(readStored(JSON.stringify({savedAt:1000,data:legacy}),2000).inquiryType,inquiryTypes[0]);});

test('service inquiry topics survive validation, receipt and lead attribution',async()=>{
  const {topicOptions,acceptedLeadEvent}=await import('../public/assets/form.mjs');
  for(const [topic,code] of Object.entries({"パンフレット・会社案内制作":"brochure","看板・広告デザイン":"sign","店舗・ブランド表現の監修":"direction","デザイン顧問":"advisory","SNS運用":"sns","LINE公式アカウント構築":"line","写真撮影":"photo","動画制作":"video"})){
    const draft={...valid,topics:[topic]};
    assert.ok(topicOptions.includes(topic));
    assert.ok(validateDraft(draft).valid);
    assert.ok(contactPayload(draft)._subject.includes(topic));
    assert.equal(acceptedLeadEvent(true,{success:true},[topic],draft.inquiryType).service_type,code);
  }
});
