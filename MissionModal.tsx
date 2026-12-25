import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ArrowRight, ArrowLeft, Repeat2 } from 'lucide-react';
import { scenarioFor, locationName, type LocationId, type Choice } from '@/game/scenarios';
import { BUILDINGS } from '@/game/ranks';
import { makeT, type Lang } from '@/lib/i18n';

type Phase = 'mission' | 'verdict';

export default function MissionModal({ level, location, lang, onClose, onComplete }: {
  level: number;
  location: LocationId;
  lang: Lang;
  onClose: () => void;
  onComplete: (choice: Choice, retry: boolean) => void;
}) {
  const t = makeT(lang);
  const scenario = scenarioFor(level, location);
  const [phase, setPhase] = useState<Phase>('mission');
  const [choice, setChoice] = useState<Choice | null>(null);
  const [retry, setRetry] = useState(false);

  useEffect(() => {
    setPhase('mission');
    setChoice(null);
    setRetry(false);
  }, [level, location]);

  const building = BUILDINGS.find((b) => b.id === location);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  function pick(c: Choice) {
    setChoice(c);
    setPhase('verdict');
    if (c.xp < 0) setRetry(true);
  }

  function finish() {
    if (choice) onComplete(choice, retry);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" dir={dir}>
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white/90 backdrop-blur border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-crimson font-bold">
              {t('missionAt')} · {locationName(location, lang)}
            </p>
            <h3 className="text-lg font-black text-ink">
              {t('level')} {level} · {building?.[lang === 'ar' ? 'ar' : 'en']}
            </h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-neutral-100 transition" aria-label="close">
            <XCircle className="w-5 h-5 text-neutral-500" />
          </button>
        </div>

        <div className="px-6 py-6">
          {scenario.choices.some((c) => c.roleSwap) && phase === 'mission' && (
            <div className="mb-5 flex items-start gap-3 bg-crimson/5 border border-crimson/20 rounded-2xl p-4">
              <Repeat2 className="w-5 h-5 text-crimson shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-crimson text-sm">{t('roleSwap')}</p>
                <p className="text-sm text-neutral-700 leading-relaxed">{t('roleSwapBody')}</p>
              </div>
            </div>
          )}

          {phase === 'mission' && (
            <>
              <p className="text-lg font-semibold text-ink leading-relaxed mb-6">{scenario[`prompt${lang === 'ar' ? 'Ar' : 'En'}` as 'promptAr' | 'promptEn']}</p>
              <div className="space-y-3">
                {scenario.choices.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => pick(c)}
                    className="w-full text-start rounded-2xl border-2 border-neutral-200 hover:border-crimson hover:bg-crimson/5 transition p-4 group"
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-medium text-ink group-hover:text-crimson transition">
                        {lang === 'ar' ? c.ar : c.en}
                      </span>
                      {lang === 'ar' ? <ArrowLeft className="w-4 h-4 text-neutral-400 group-hover:text-crimson" /> : <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-crimson" />}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {phase === 'verdict' && choice && (
            <div>
              <p className="text-base font-semibold text-ink mb-4">{lang === 'ar' ? choice.ar : choice.en}</p>
              <div className={`rounded-2xl p-5 mb-5 border-2 ${choice.xp > 0 ? 'bg-emerald-50 border-emerald-300' : 'bg-red-50 border-red-300'}`}>
                <div className="flex items-center gap-2 mb-2">
                  {choice.xp > 0 ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600" />
                  )}
                  <span className={`font-black ${choice.xp > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                    {choice.xp > 0 ? t('goodChoice') : t('badChoice')}
                  </span>
                  <span className={`ms-auto font-black text-xl ${choice.xp > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                    {choice.xp > 0 ? `+${choice.xp}` : choice.xp} XP
                  </span>
                </div>
                {(lang === 'ar' ? choice.verdictAr : choice.verdictEn) && (
                  <p className="text-sm leading-relaxed text-ink">
                    <span className="font-bold">{t('lesson')}: </span>
                    {lang === 'ar' ? choice.verdictAr : choice.verdictEn}
                  </p>
                )}
              </div>
              {choice.roleSwap && (
                <p className="text-sm text-crimson font-semibold mb-5 flex items-center gap-2">
                  <Repeat2 className="w-4 h-4" /> {t('roleSwap')}: {lang === 'ar' ? 'عشت دور الطرف الآخر في هذه المهمة.' : 'You lived the other side’s role in this mission.'}
                </p>
              )}
              {retry ? (
                <button
                  onClick={() => { setPhase('mission'); setRetry(false); }}
                  className="w-full flex items-center justify-center gap-2 bg-crimson text-white font-black py-3.5 rounded-2xl hover:bg-crimsonDark transition"
                >
                  <RotateCcw className="w-5 h-5" /> {t('retry')}
                </button>
              ) : (
                <button
                  onClick={finish}
                  className="w-full flex items-center justify-center gap-2 bg-ink text-white font-black py-3.5 rounded-2xl hover:bg-neutral-800 transition"
                >
                  {t('continueBtn')} <ArrowRight className="w-5 h-5 rtl:hidden" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
