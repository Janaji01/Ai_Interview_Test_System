import { generateQuestions } from './groqService.js';
import { supabase } from './supabaseClient.js';

// ── Static Government Datasets (Fallback) ───────────────────────────────────
export const TNPSC_DB = [
  { id:'t1', type:'mcq', question:'Which district of Tamil Nadu has the lowest population density?', options:['Nilgiris','Dharmapuri','Krishnagiri','Perambalur'], correct:0, explanation:'The Nilgiris district has the lowest population density due to its mountainous terrain.' },
  { id:'t2', type:'mcq', question:'The Palk Strait separates India from which country?', options:['Maldives','Sri Lanka','Myanmar','Bangladesh'], correct:1, explanation:'Palk Strait separates Tamil Nadu (India) from Sri Lanka.' },
  { id:'t3', type:'mcq', question:'Tamil Nadu\'s State Animal is?', options:['Elephant','Tiger','Nilgiri Tahr','Spotted Deer'], correct:2, explanation:'The Nilgiri Tahr is the State Animal of Tamil Nadu.' },
  { id:'t4', type:'mcq', question:'Which river is called the "Ganges of the South"?', options:['Cauvery','Vaigai','Palar','Tamiraparani'], correct:0, explanation:'River Cauvery is revered as the Ganges of the South.' },
  { id:'t5', type:'mcq', question:'Who was the first Chief Minister of Tamil Nadu?', options:['M. Karunanidhi','C.N. Annadurai','P.S. Kumaraswamy Raja','O. Ramaswamy Reddiar'], correct:2, explanation:'P. S. Kumaraswamy Raja was the first Chief Minister of Madras State (now Tamil Nadu).' },
  { id:'t6', type:'mcq', question:'Tamil Nadu was formed on which date?', options:['26 Jan 1950','1 Nov 1956','14 Jan 1969','15 Aug 1947'], correct:2, explanation:'Tamil Nadu was officially renamed from Madras State on 14 January 1969.' },
  { id:'t7', type:'mcq', question:'Headquarters of TNPSC is located in?', options:['Madurai','Coimbatore','Chennai','Salem'], correct:2, explanation:'TNPSC headquarters is in Chennai, Tamil Nadu.' },
  { id:'t8', type:'mcq', question:'Which is the largest district of Tamil Nadu by area?', options:['Coimbatore','Dindigul','Villupuram','Sivaganga'], correct:0, explanation:'Coimbatore is the largest district in Tamil Nadu by area.' },
  { id:'t9', type:'mcq', question:'Which Tamil king is associated with the construction of the Grand Anicut?', options:['Karikala Chola','Rajaraja I','Rajendra Chola','Kulottunga'], correct:0, explanation:'Karikala Chola built the Grand Anicut (Kallanai) across the Cauvery river.' },
  { id:'t10', type:'mcq', question:'The SriRangam temple is situated on which island?', options:['Sriharikota','Rameswaram','Srirangam','Pamban'], correct:2, explanation:'The Srirangam temple is on an island formed by the Cauvery and Kollidam rivers.' },
];

export const UPSC_DB = [
  { id:'u1', type:'mcq', question:'Article 370 of the Indian Constitution was related to which state?', options:['Nagaland','Sikkim','Jammu & Kashmir','Mizoram'], correct:2, explanation:'Article 370 granted special autonomous status to Jammu & Kashmir.' },
  { id:'u2', type:'mcq', question:'Which constitutional amendment lowered the voting age from 21 to 18?', options:['61st','42nd','52nd','73rd'], correct:0, explanation:'The 61st Constitutional Amendment (1988) reduced voting age to 18.' },
  { id:'u3', type:'mcq', question:'Panchsheel Treaty was signed between India and?', options:['Nepal','Myanmar','China','Pakistan'], correct:2, explanation:'The Panchsheel Agreement was signed by India and China in 1954.' },
  { id:'u4', type:'mcq', question:'Which Fundamental Right is available to citizens only (not foreigners)?', options:['Right to Equality','Right to Freedom of Religion','Right to vote','Right against Exploitation'], correct:2, explanation:'The right to vote is a constitutional right available only to Indian citizens.' },
  { id:'u5', type:'mcq', question:'The "Green Index" is published by which organisation?', options:['UNEP','World Bank','IMF','WHO'], correct:1, explanation:'The World Bank publishes the Adjusted Net Savings / Green Index.' },
  { id:'u6', type:'mcq', question:'Who appoints the Chief Election Commissioner of India?', options:['Prime Minister','Chief Justice','President','Parliament'], correct:2, explanation:'The Chief Election Commissioner is appointed by the President of India.' },
  { id:'u7', type:'mcq', question:'The Directive Principles of State Policy are inspired by the Constitution of?', options:['USA','Ireland','Canada','Australia'], correct:1, explanation:'Directive Principles are borrowed from the Irish Constitution.' },
  { id:'u8', type:'mcq', question:'Which Article of the Indian Constitution deals with the Right to Education?', options:['Article 19','Article 21','Article 21A','Article 32'], correct:2, explanation:'Article 21A provides free and compulsory education for children aged 6–14.' },
  { id:'u9', type:'mcq', question:'The Planning Commission of India was replaced by?', options:['Finance Commission','NITI Aayog','Economic Advisory Council','RBI'], correct:1, explanation:'NITI Aayog replaced the Planning Commission in January 2015.' },
  { id:'u10', type:'mcq', question:'Which schedule of the Constitution deals with languages?', options:['6th','7th','8th','9th'], correct:2, explanation:'The 8th Schedule lists the 22 officially recognized languages of India.' },
];

// ── Exported fetch function ───────────────────────────────────────────────────
export async function fetchQuestions({ interviewType, subType, difficulty, resumeText }, signal = null) {
  const counts = { easy: 5, medium: 10, hard: 20 };
  const count  = counts[difficulty] ?? 5;

  if (interviewType === 'government') {
    try {
      if (signal?.aborted) throw new Error('Aborted by user');
      const { data, error } = await supabase
        .from('government_questions')
        .select('*')
        .eq('exam_type', subType) // 'tnpsc' or 'upsc'
        .eq('difficulty', difficulty)
        .limit(count)
        .abortSignal(signal);

      if (error) throw error;

      if (data && data.length > 0) {
        return data.map(q => ({
          id: q.id,
          type: q.options ? 'mcq' : 'written',
          question: q.question_text,
          options: q.options,
          correct: q.correct_index,
          explanation: q.explanation
        }));
      }
    } catch (e) {
      if (e.message !== 'FetchError: The user aborted a request.' && e.message !== 'Aborted by user') {
        console.warn('Database fetch failed, falling back to static questions:', e.message);
      } else {
        throw e;
      }
    }

    if (signal?.aborted) throw new Error('Aborted by user');
    const db = subType === 'tnpsc' ? TNPSC_DB : UPSC_DB;
    const pool = [];
    while (pool.length < count) pool.push(...db);
    return pool.slice(0, count);
  }

  return generateQuestions({ interviewType, subType, difficulty, resumeText }, signal);
}
