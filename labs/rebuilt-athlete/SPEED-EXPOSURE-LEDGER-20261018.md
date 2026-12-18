# Rebuilt Athlete · Speed Exposure Ledger

**Opened October 18, 2026. Interval screenshots verified later that day.** Athlete: Brice. Companion to [dated run observations](LONG-RUN-COMPARISON.md) and [physical goals](../../docs/studies/REBUILT-ATHLETE-BODY-GOAL-20260923.md). This is an evidence tracker, **not** a training schedule or a speed prescription. The present block's formal start/end dates were not established in the October 18 conversation; the ledger begins with the newly supplied evidence and can backfill older activities when original recordings are available.

## Why track

Brice wants to observe the amount of time he spends running at progressively faster paces and whether those paces become repeatable over 400 m, 800 m, 1 mile, 2 miles or longer. During this phase he also wants aerobic treadmill work recorded primarily as **duration + HR**, rather than forcing treadmill pace. First speed-exposure threshold: **7:42/mi or faster**. Capture time in 15-second pace bands, including the 7-, 6- and eventually 5-minute-per-mile ranges. Record naturally occurring faster running separately from purposeful track repetitions, rather than using these counts to require speed on every outing.

A pace band is an **external performance exposure**, not a distinct muscle-fiber type. Different fiber populations are recruited according to relative force, intensity, fatigue and individual physiology; crossing 7:00 or 6:00/mi does not activate a unique fiber category. The time-at-pace ledger helps explain exposure and specificity, not diagnose fiber composition, VO₂ max, economy or lactate threshold.

## Classification and exact counting rules

1. **Two complementary views:** calendar-minute ranges, for intuitive totals (**7:00–7:59/mi**, **6:00–6:59/mi**, **5:00–5:59/mi**); and custom **15-second windows anchored on 7:42**. The custom windows are 7:28–7:42, 7:13–7:27, 6:58–7:12, 6:43–6:57, 6:28–6:42, 6:13–6:27, 5:58–6:12, 5:43–5:57, 5:28–5:42, etc. All endpoints inclusive at the displayed 1-second/mi resolution; internal calculations should use unrounded pace in seconds/mi. 7:42 is a study cutoff, not a compulsory target.
2. **Time ≥ threshold:** sum recorded moving time at **≤7:42/mi** when high-resolution speed data are available. Also record individual times in each nonoverlapping band and time in each minute-range, and keep total run time (including slower work) available for denominator/context. Label the sampling and smoothing approach. Without time-series data the exact time-at-pace totals are **unknown**, not zero.
3. **Sustained holds:** separately report uninterrupted moving stretches of at least **400 m, 800 m, 1 mile and 2 miles** at a mean pace within / faster than the relevant band. Also record actual segment average pace and duration. A 400 m interval in 88 seconds is exposure at 5:54/mi *averaged over the rep*, even if instantaneous points vary. For a claim of sustained 400 m at a specific band, use lap/segment duration and distance rather than assuming each instant stayed inside the band. Segments cannot double count for aggregate time totals; nested sustained-distance milestones may be reported separately with their own definitions.
4. **Source quality:** Prefer original Garmin **FIT** file with timestamped speed/distance records and lap/event records; TCX or GPX may support partial pace calculations, although GPX often lacks intervals/paused time and treadmill speed. Reconstruct pauses from timers where available and exclude walking/recovery from *work-interval* metrics, while retaining them in whole-session summary. The Garmin connection on October 18, 2026 exposed activity summaries only (Free tier); it did **not** expose the detailed pace series or lap events. Screenshots of Garmin laps are useful to enter lap-averaged intervals, but **cannot** establish per-second band totals.
5. **Filtering:** GPS instantaneous pace can oscillate, especially on a track. For road/track time-in-band prefer a short moving-speed smoothing window (for example, 10 seconds) applied transparently to FIT speed/distance with known pauses removed. Explicitly mark data-quality failures and any smoothing uncertainty. Keep 400/800/mile work-rep averages independent of the sample histogram. Do not equate an isolated device maximum speed with a sustained 5-minute-mile-range exposure. For treadmill sessions, record treadmill-reported pace or calibrated footpod pace only if supplied, otherwise time + HR.
6. **Comparability:** Separate treadmill aerobic, road free rhythm and track interval sessions; report shoes, surface, heat, hydration, sleep/recovery, and RPE only as supplied. Distinct loads are not scored as better/worse. Do not prescribe more speed or mileage based on the ledger.
7. **Record scopes:** Each entry must specify source device, date, and verification status: *connected Garmin summary*, *athlete report*, *photo-derived lap*, or *FIT-derived*. Do not interpolate missing splits. Avoid counting full-mile average paces as exact second-by-second band residency.

## Current recorded evidence

| Date | Session | Device/source | Moving/recorded duration | Distance | Pace | Avg / max HR | Time at ≤7:42/mi | Exact 15-second bands | 400/800/1 mi/2 mi exposures |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Oct 17 | Palm Beach spontaneous road run, gifted ASICS shoes | Forerunner 965; Garmin summary and owner lap screenshots | 55:21 | 7.00 mi | 7:54/mi overall | 144 / 163 bpm | **Unknown**; mile 5 averaged 7:40/mi, not proof all its seconds were ≤7:42 | Pending original recording | One whole-mile **lap average** 7:40/mi; sustained-band residency not verified |
| Oct 18 06:56 | Treadmill aerobic by time/HR | Forerunner 965; connected summary, ID `24767168775` | 60:31 | 8.06 km ≈ 5.01 mi (watch) | 7.51 min/km ≈ 12:05/mi (watch) | 113 / 125 bpm | **Not assessed** (aerobic time/HR focus) | Not assessed; treadmill calibration not provided | Not assessed |
| Oct 18 08:57 | Miami Beach track, mixed short repetitions | Forerunner 965; connected summary, ID `24768331932`, owner recollection | 22:04 | 5.17 km ≈ 3.21 mi | 4.27 min/km ≈ 6:52/mi overall **including any recoveries recorded** | 151 / 179 bpm | **17:04.9** in 8 timed work laps averaging 5:57–6:12/mi, all faster than 7:42; *not second-by-second time at speed* | **Verified by Garmin interval screenshot as lap-average categories; second-by-second distribution still unknown** | **Verified Garmin interval screen: 5 × about 400 m + 3 × about 800 m**, with recoveries and brief rests. See October 18 verified work table below. |

**Reconciliation resolved by October 18 screenshots:** Garmin's Intervals screen contains **five short Run rows (~0.25–0.26 mile)** and **three longer Run rows (~0.51 mile)**, each with a timestamp and average pace. This supersedes the earlier uncertain recollection of ten total reps. Rounded distance of 0.25–0.26 and 0.51 mi is not a calibrated track measurement. Work durations total 17:04.9; the full recording is 22:03.8 (22:04 rounded). Garmin also records recoveries/brief rests, and the Run/Walk classification shows 19:15 run and 1:50 walk. Do not sum these distinct classification schemes as separate exercise volumes.

**October 17 prior visual pace laps:** 8:02, 7:52, 7:53, 8:00, **7:40**, 7:58, 7:52 per mile. Brice clarified that 7:40 felt like 8:00 and that subsequent slowing was a conscious choice because of sun exposure and felt underhydration, not proof the pace became harder. Those splits can be used as *whole-mile average* benchmarks, not as exact seconds within 15-second pace zones.

**Historical baseline available:** The October 14 spontaneous six-mile outdoor outing and September 25 / October 4 / October 9 longer-run records are in [LONG-RUN-COMPARISON](LONG-RUN-COMPARISON.md). Their displayed splits/whole-run averages can backfill benchmark examples, but **not exact pace-band minutes** without original traces. The October 17 Garmin profile estimated VO₂ max 52, and the October 17 four-week screenshot showed a rising estimate; keep that an indirect supporting fitness marker, not a speed-bin measure.

## Weight, phenotype and recovery observation · October 18

The athlete reported weighing **190 lb** on October 18 (scale, time relative to food/fluid and standardized morning conditions unspecified). He says running at faster speeds felt heavier at this weight, even though he enjoyed both morning sessions. **Current preference clarified:** trend toward the lower end of the previously approved body range, around **185 lb with visible muscle**, retaining specific areas of muscular fullness rather than treating size as equal to total body weight. One 190-lb reading is not a validated baseline, measured fat gain or reason to restrict fueling. Consider the burden of recent training, sleep, hydration and bone-recovery context before attributing the sensation solely to body mass. The owner wishes to preserve both speed capacity and muscular appearance through intelligently distributed strength work, without increasing the current exercise prescriptions or creating a calorie-restriction plan here.

## What is needed for quantitative totals

- **Best:** Export each Garmin activity's original FIT file from Garmin Connect and supply it. A separate original recording for the October 18 track session and October 17 Palm Beach run would let the study compute the bins; more files can then be backfilled. A TCX is second choice if FIT unavailable.
- **Fallback:** Garmin lap/interval screenshots (date, lap number, duration, distance, average pace) plus details for recoveries. These can establish times spent on *recorded work repetitions by lap-average pace*, not sample-accurate time within 15-second pace bands.
- **Do not claim from current API:** neither the precise 400/800 splits nor seconds at 7:42, in 6:xx/mi or 5:xx/mi. Even a peak-speed reading cannot confirm sustained exposure.

## Provenance and publication

Garmin Forerunner 965 activity summaries retrieved through the user's connected Fitness AI Connector on October 18, 2026; October 17 Strava/Garmin screenshots, October 17 four-week Garmin VO₂ max image, and October 18 athlete first-person conversation. **Insights derived in part from Garmin device-sourced data.** Source-document update does not establish live website deployment, FORM app/Forge syncing, changes to coach assignments, or automation of Garmin imports. This ledger must not be presented as an automatic feed while the connector provides only summaries.

## October 18 · Timed speed exposure from Garmin intervals

**Screenshot readback, not FIT sample-level data.** The Garmin Intervals screen confirms these eight Run work entries. Run row index, displayed duration, Garmin distance and pace are retained without inventing missing lengths, rest periods or per-second speeds.

| Work rep | Duration | Garmin recorded distance | Displayed avg pace | Category by average |
| --- | --- | --- | --- | --- |
| 400-ish #1 | 1:32.2 | 0.26 mi | 5:57/mi | 5:43–5:57 |
| 400-ish #2 | 1:31.6 | 0.25 mi | 6:00/mi | 5:58–6:12 |
| 400-ish #3 | 1:32.4 | 0.26 mi | 6:01/mi | 5:58–6:12 |
| 400-ish #4 | 1:32.4 | 0.25 mi | 6:05/mi | 5:58–6:12 |
| 800-ish #1 | 3:09.8 | 0.51 mi | 6:12/mi | 5:58–6:12 |
| 800-ish #2 | 3:07.8 | 0.51 mi | 6:05/mi | 5:58–6:12 |
| 800-ish #3 | 3:05.8 | 0.51 mi | 6:04/mi | 5:58–6:12 |
| Closing 400-ish #5 | 1:32.9 | 0.26 mi | 5:58/mi | 5:58–6:12 |

**Totals:** 17:04.9 of measured work reps; **1:32.2** classified into 5:43–5:57/mi by lap mean; **15:32.7** classified into 5:58–6:12/mi by lap mean. Across conventional minute ranges, **3:05.1** from two work reps averaged 5:xx/mi and **13:59.8** from six reps averaged 6:xx/mi. No work rep averaged 7:xx/mi. These are **work-interval duration totals based on average pace**, not proof that each second remained in the nominated category.

The whole track recording shows 3.21 mi, 22:03.8 total, 6:52/mi whole-session average, 151 bpm average and 179 maximum on the Garmin connector (Strava displays 152 bpm whole-session average); 3.2 aerobic and 3.7 anaerobic Garmin Training Effect; 438 W mean power; 154 spm overall cadence (affected by stops), 187 maximum; 1.45 m mean stride length; 6.4% mean vertical ratio; 9.1 cm oscillation; **217 ms mean ground contact time**, all device outputs not independently verified measures of running economy. Garmin configured HR-zone distribution: Z5 5:41, Z4 9:26, Z3 3:08, Z2 1:54, Z1 1:26. Power-zone distribution differs and is not equivalent to HR zones. Garmin’s device-temperature display ranges 77–79°F and must not be reported as reliable ambient air temperature.

**Workload context:** This track exposure followed 60:31 of treadmill running, Garmin 5.01 mi, 113 bpm average, 125 bpm maximum, intended as aerobic time/HR rather than a pace challenge. The two sessions are recorded separately. The athlete describes enjoying both, with faster running feeling heavier at a scale-measured 190 lb than at his desired muscular weight closer to 185. Do not infer the cause from scale weight alone.

## Baseline anchor · October 10, and block entry · October 12–18

The user identifies the October 10 **run with Matt, while Adrian followed on a bike**, as the first especially clear felt transition to freer running, accompanying the period when the Garmin VO₂ max estimate rose and remained higher. **Observation anchor: October 10.** October 12–18 is independently documented in the existing [Velocity Automaticity study record](VELOCITY-AUTOMATICITY-20261013.md) as the entry/read week of the authored running block. These are different dates for different purposes, not conflicting program prescriptions.

- **October 9 with Julius:** 10 mi in 1:22:57, average 8:18/mi, with pace feeling more available as a self-selected social outing. Contextual precursor, not falsely counted as completed miles in 7:42-or-faster bins.
- **October 10 with Matt (Adrian on bike):** 3 mi at 7:18/mi; full-mile laps **7:37, 7:17, 7:00**; HR 139 avg; cadence 168; stride 1.30 m; GCT 250 ms; vertical ratio 7.4%; oscillation 9.7 cm. The user reports relaxed movement with music and a deliberate decision to finish before quality deteriorated. Source: athlete’s October 10 conversation. The whole-mile lap-average paces qualify for the wider chart, but the file has not been received to time-classify second-by-second pace.
- **October 12:** 20:00 warm-up / 2.67 mi at 7:29/mi, then originally intended 2 × 10 minutes faster; the user broke the quicker work into shorter pieces to preserve fluidity. Entire activity: 5.27 mi in 36:53 moving time, 7:00/mi moving-average pace; 159 avg HR, 239 ms GCT, 1.32 m stride. Faster interval durations are not quantified here without the actual laps/FIT.
- **October 13:** 3 × 1 mile with 2:30 recovery, splits **7:05 (HR 141), 6:40 (HR 169), 6:48 (HR 168)**, average 6:51/mi; 242 ms GCT, 1.36 m stride, average HR 159. Using displayed full-mile split paces (rounded to whole seconds) their nominal qualifying lap durations sum to about **20:33**, while the Garmin activity record reports 20:36 for all three. Do not force reconciliation from rounded splits or treat the entire 20:36 as a FIT-verified speed histogram.
- **October 14:** 6 miles in 50:05 at 8:20/mi, recorded separately in [long-run observations](LONG-RUN-COMPARISON.md), not a new session just because FORM athletes did track intervals that morning.
- **October 17:** 7 miles at 7:54/mi average; mile 5 was **7:40/mi averaged across the whole mile**. Brice said it felt no harder than 8:00/mi and deliberately eased because of sun and hydration concerns. Record the lap as benchmark, not precise per-second bin residency.
- **Other two prior track sessions:** exact athlete session identities, dates and FIT/lap evidence remain pending user uploads. Do not substitute Adrian/Tinius filmed intervals or another athlete’s programmed work.

**Observational goal:** Brice wants the **7:42–7:20/mi corridor** eventually to become ordinary low-aerobic running. When repeatable matched-condition efforts demonstrate low-aerobic cost (ideally grounded in an individualized LT1/VT1 or credible submaximal assessment), manageable HR drift, low perceived effort, and normal recovery, the corridor may be *retired from special speed milestones* and treated as ordinary aerobic mileage. No number of accumulated fast minutes alone can establish this transition.

## Graph projection · October 18

The graphical study workbench now lives at [Speed Exposure](speed-exposure/index.html). Its views cover documented duration in 15-second **lap-average pace** bins, aerobic cost and Garmin VO₂ max estimate, stride length/ground-contact time alongside pace, and durability with continuous versus repeated exposures. It does not pretend to reconstruct FIT speed histograms, physiological lactate thresholds or same-day tissue adaptation from current incomplete data.

**Research context:** A 2024 systematic review and meta-analysis supports some improvements in running economy from high-load strength training and plyometrics, with speed-dependent effects (https://pmc.ncbi.nlm.nih.gov/articles/PMC11052887/). A 2025 recreational-runner study found LT1 running speed deteriorated after 90 min of low-intensity running, supporting durability as distinct from rested fitness (https://pmc.ncbi.nlm.nih.gov/articles/PMC11889008/). Neither study establishes a universal adaptation dose such as 30 cumulative minutes at a particular pace. The dashboard does not override FORM Athlete System prescriptions or medical return-to-running guidance.


## October 22 · Original Garmin FIT, Descent Into Ruin

**Source:** Athlete-uploaded ZIP on October 22, Garmin activity 24812863860_ACTIVITY.fit. This entry is a selected study observation, not a submitted FORM completion or a new live training prescription.

### Recorded fast work, recoveries excluded

| Rep | Duration | Distance | Lap average |
| --- | ---: | ---: | ---: |
| Mile | 5:59.548 | 1609.34 m | 5:59.5/mi |
| 800m 1 | 2:52.741 | 800 m | 5:47.5/mi |
| 800m 2 | 2:57.231 | 800 m | 5:56.6/mi |
| 400m 1 | 1:22.290 | 400 m | 5:31.1/mi |
| 400m 2 | 1:22.056 | 400 m | 5:30.2/mi |
| 400m 3 | 1:22.423 | 400 m | 5:31.6/mi |
| 400m 4 | 1:26.740 | 400 m | 5:49.0/mi |
| **Total work** | **17:23.029** | **4809.34 m (2.99 mi)** | **5:49/mi** |

### Estimated time within instantaneous speed bands

This is a **different measurement** from categorizing whole reps by their average pace. Garmin FIT enhanced-speed records were restricted to the seven work-lap boundaries. Within each lap, a centered rolling median of eleven consecutive speed samples (approximately 11 seconds for one-second records) was applied. Each result contributes elapsed time to the next sample, capped by that work lap's end. Recovery/pause laps were excluded. Pace transitions, GPS noise and choice of smoothing window make these estimates approximate.

| Smoothed speed sample band | Estimated time |
| --- | ---: |
| Faster than 5:30/mi | 2:04 |
| 5:30–5:44/mi | 3:51 |
| 5:45–5:59/mi | 4:54 |
| 6:00–6:14/mi | 5:33 |
| 6:15/mi or slower | 1:01 |
| **Total sampled work time** | **17:23** |

Estimated sampled time **faster than 6:00/mi: 10:49**. These results do not imply 10:49 of uninterrupted sub-6:00 running. Work-lap averages are independently calculated from elapsed time and distance, and are the more robust measure of sustained rep execution.

### Athlete explanation and comparison to prior runs

- The first warm-up stride felt like grinding or forcing the pace, around 7:00/mi. Subsequent strides loosened, and the main workout felt controlled and smooth, despite a recorded session HR maximum of 185 bpm.
- The fourth 400m was affected by a late start and trying to film with sweaty hands. This explains the 1:26.7 split in the athlete's account; it must **not** be labeled a late-workout fitness fade.
- Quinn, Jacob and Kevin were present. Group rhythm assisted pacing. The social environment is context, not proof of lower physiological load.
- Oct 17: seven outdoor miles, 55:21 (7:54/mi overall), including a 7:40 full-mile average. Exact speed-bin time absent.
- Oct 18: 60:31 aerobic treadmill, average HR 113; 17:04.9 of separately timed faster track work from verified screenshots. Original speed trace absent here.
- Oct 19: iRUN group intervals reported; full trace not available in this ledger.
- Oct 21: 6.05 miles in 50:07 (8:17/mi) after strength; no original detailed trace available here.
- Oct 22: 17:23 of fast work in broken track repetitions at 5:49/mi average, excluding recoveries. This is not three uninterrupted miles at 5:49.
- Recovery-first decision: no running on Oct 23; easy Alo social 5K Oct 24, with future Monday iRUN and Thursday FORM Track as preferred, coach-reviewed quality opportunities rather than automatic demands.

**Limit:** Faster rep time and a good mechanical feeling do not prove improvement in running economy, tibial load tolerance, lower cardiac cost at matched pace, or readiness for an automatic mileage increase. Other recent runs remain summary/lap-level evidence unless their original recordings are supplied.



## October 22 · Detailed work-lap running mechanics

**Source and scope:** Original Garmin Forerunner 965 FIT activity 24812863860, 1,204 timestamped record messages; the running-dynamics comparison uses only the seven timed Run work laps, excluding warm-up, recovery and post-work records. Each row is a mean of valid moving samples within that recorded work lap (positive running cadence, speed at least 2.4 m/s). FIT field transformations: half-cadence and fractional cadence to full steps/min; raw step length /10,000 to metres; stance time /10 to milliseconds; vertical oscillation /100 to centimetres; vertical ratio /100 to percent. One-second-ish samples are not independent experiments and rounding does not imply instrument-level precision.

| Work lap | Mean pace /mi | Mean steps/min | Mean step length | Mean ground contact | Vertical oscillation | Vertical ratio | Mean HR |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1600 m, 5:59.548 | 5:59.5 | 178.2 | 1.50 m | 217.9 ms | 9.60 cm | 6.42% | 166.7 bpm |
| 800 m 1, 2:52.741 | 5:47.5 | 178.5 | 1.55 m | 213.0 ms | 9.73 cm | 6.27% | 159.5 bpm |
| 800 m 2, 2:57.231 | 5:56.6 | 177.8 | 1.50 m | 218.6 ms | 9.64 cm | 6.45% | 167.9 bpm |
| 400 m 1, 1:22.290 | 5:31.1 | 182.3 | 1.62 m | 202.5 ms | 9.57 cm | 5.91% | 157.8 bpm |
| 400 m 2, 1:22.056 | 5:30.2 | 181.9 | 1.61 m | 201.9 ms | 9.63 cm | 5.98% | 165.3 bpm |
| 400 m 3, 1:22.423 | 5:31.6 | 181.1 | 1.61 m | 204.7 ms | 9.68 cm | 6.01% | 163.9 bpm |
| 400 m 4, 1:26.740 | 5:49.0 | 179.3 | 1.55 m | 212.0 ms | 9.63 cm | 6.24% | 164.9 bpm |
| **All 7 timed work laps** | **5:49** | **179.1** | **1.54 m** | **213.3 ms** | **9.64 cm** | **6.28%** | **164.6 bpm** |

Work metrics are sampled device estimates, not lab-calibrated mechanics. All seven work laps supplied valid ground-contact and step-length sample data after filtering (approximately 1,012 moving samples). The FIT file did not provide usable left-right ground contact balance for this session; **do not infer symmetry**.

**What is meaningful:** The first three 400 m reps show consistently quicker pace and a speed-dependent combination of longer measured step length (about 1.61 m versus 1.50 m in the mile), cadence about 182 versus 178 steps/min, and shorter ground contact (about 203 versus 218 ms). Faster running normally produces these changes, so these numbers are evidence of *how* speed was accessed on this day, not proof of improved efficiency. Oct 22 work-only sample means must not be compared directly with the Oct 18 entire track recording's 217 ms average GCT and 1.45 m stride length, where recovery and idle periods were included. Further matched-pace work across comparable days is needed.

**Athlete context:** The first warm-up stride felt forced; work felt smooth. The last 400 was distracted, not reported as a physical fade. Heart rate was high despite smooth perceived mechanics, and the device reached 185 bpm in the full recorded session. Neither the last-lap values nor raw HR establish a biomechanical breakdown.

**Ongoing run ID review:** See [Run Evidence Review Standard](RUN-EVIDENCE-REVIEW-STANDARD.md) for how supplied activity IDs are screened for lap pace, time-at-pace, stride/step length, cadence, ground contact time, vertical oscillation/ratio, cardiac cost and recovery. A Garmin activity ID can identify a summary record, but source-level mechanics and sample-accurate pace bins require the original FIT trace or a compatible detailed record. Unavailable fields remain unknown.

## October 24 · Alo social run plus late pace exposure

**Original Garmin Forerunner 965 FIT, activity 24837024233.** Athlete report: left bicycle at Maddie, ran to 1 Hotel, joined approximately three Alo social miles, extended to 10.42 miles for enjoyment and endurance. Later increased speed near the Garmin-estimated threshold pace. The movement felt fluid but its rhythm and symmetry required conscious holding; Brice felt losing the beat could make the stride harder to regain. No claim of two completed formal two-mile repeats, and no retroactive change to the easy social 5K prescription.

- **10.42 mi, 1:28:11 moving/timer**, average HR **148 bpm**, peak **181 bpm**. Elapsed time includes a substantial club/social stop. Recorded laps include a 0.41-mi partial lap between complete-mile laps.
- Final two full mile laps: **7:35.1 / HR 178**, **7:23.6 / HR 174**. Combined **14:58.7 / 2.00 mi**, about **7:29/mi**. Garmin screenshot around Oct 17 estimates threshold near 7:27/mi and 166 bpm, not a verified lactate threshold. Heart rate late was above that estimate despite controlled reported sensation.
- Recorded late-lap mechanics: cadence **170 / 170 spm**, step length **1.247 / 1.266 m**, ground contact **251.6 / 248.8 ms**, vertical oscillation about 9.4 cm. Changes co-occurred with speed increase, not a matched-pace efficiency result.

### Estimated time at pace from smoothed FIT samples

From timestamped enhanced-speed samples near 1 Hz: use a **30-second trailing median**, restarting after clock gaps greater than two seconds. Require ten valid readings per uninterrupted window and exclude speeds under 1.0 m/s. Classified **5,176 seconds (86:16)** of **5,291 seconds (88:11)** timer time. Unclassified start/stop/invalid transitions: **1:55**. Source sampling and smoothing make these *estimates*, not proof of continuous intervals at the displayed pace. Do not sum with whole-mile-average or track work bins as though methods were identical.

| Smoothed pace | Classified moving time |
|---|---:|
| Faster than 7:00/mi | 0:00 |
| 7:00–7:29/mi | 9:19 |
| 7:30–7:59/mi | 17:26 |
| 8:00–8:29/mi | 16:17 |
| 8:30–8:59/mi | 27:40 |
| 9:00–9:29/mi | 9:32 |
| 9:30/mi or slower | 6:02 |

Classified below 8:00/mi: **26:45**. Classified below 7:00/mi: **0:00**. The [Speed Exposure workbench](speed-exposure/index.html#speed) keeps this sample-derived distribution distinct from the historical lap-average bars.

**Next question:** Can Brice sustain an equally fluid rhythm at comparable speed with less conscious correction, and regain it when disturbed? No left-leg-specific attention pattern, next-day recovery, measured symmetry, or clinical threshold has yet been established. FORM/Forge prescriptions were not changed.

## October 26 · iRUN 5K, company and late rhythm

**Source:** Original athlete-supplied Garmin Forerunner 965 FIT, activity `24863469052` (`24863469052_ACTIVITY.fit`), athlete debrief October 27. Full original recording and the detailed first-person note remain in private athlete storage. This selected evidence is not a FORM completion or a new prescription.

### Actual work separated from travel running

The original recording includes **7.74 miles / 12.45365 km** and **1:01:04 timer time** within about 1:40:48 of elapsed clock time including group stops. Timer events and the athlete account distinguish four parts:

| Segment | Approximate distance | Timer duration | Pace /mi | Sampled mean HR |
| --- | ---: | ---: | ---: | ---: |
| Warm-up to iRUN | 2.816 km | 14:52 | 8:30 | 153 bpm |
| Jog to the loop location | 2.397 km | 15:01 | 10:05 | 121 bpm |
| **Continuous iRUN 5K loop effort** | **4.989 km** | **20:01** | **6:27** | **163 bpm** |
| Cool-down to the store | 2.247 km | 12:10 | 8:43 | 127 bpm |

The loop effort begins with a timer start at **7:11:21 PM EDT** and ends at **7:31:22 PM**. It was 11 m short of 5.000 km according to the watch, so **20:01 is a recorded continuous effort, not a certified 5K race result**. Across the full activity, Garmin reports 144 bpm average and 172 bpm maximum. Phase means are sampled from the FIT and exclude the long pauses. The first two segments contain brief watch pauses. They are not equivalent to continuous race work.

The athlete describes three course loops. The original FIT auto-laps are every mile, not the course loops. Dividing the 4.989 km continuous effort into three equal-distance sections is the honest proxy:

| Third (~1.663 km) | Approx. time | Pace /mi | Mean HR | Cadence | Step length | Contact | Vertical oscillation | Vertical ratio |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First | 6:41 | 6:28 | 162 bpm | 175 spm | 1.427 m | 230 ms | 9.68 cm | 6.78% |
| Middle | 6:49 | 6:35 | 163 bpm | 172 spm | 1.408 m | 236 ms | 9.82 cm | 6.97% |
| Final | 6:31 | 6:18 | 165 bpm | 174 spm | 1.467 m | 229 ms | 9.87 cm | 6.73% |

**Work-only means:** about 173 spm cadence, 1.43 m step length, 232 ms contact and 163 bpm HR. As in earlier FIT reviews, cadence is doubled from Garmin's cycle field; step length, contact and vertical metrics use decoded FIT units. These are device estimates and cannot establish left/right symmetry or a trained economy change. A faster pace naturally affects step length and contact time. The middle third did slow modestly; the final third was faster, with no observed mechanical collapse in this limited comparison.

### Estimated sample time at pace

The continuous 20:01 iRUN segment is the only input. Every ~1-second enhanced-speed reading inside the timer boundary was classified using a **centered 11-second rolling median**. Each estimate receives the time until the next record, capped at two seconds and the interval boundary; all 1,201 seconds classified. This is separate from assigning the whole effort to its **6:27/mi average-pace** band in the public workbench. Instantaneous GPS speed remains noisy and the displayed bins are approximate.

| Smoothed sample pace | Estimated time |
| --- | ---: |
| Faster than 6:00/mi | 0:18 |
| 6:00–6:14/mi | 3:41 |
| 6:15–6:29/mi | 5:53 |
| 6:30–6:44/mi | 8:52 |
| 6:45–6:59/mi | 1:12 |
| 7:00/mi or slower | 0:05 |
| **Total continuous work** | **20:01** |

### Athlete account and working variables

- **Company:** A runner helped establish a comfortable rhythm through the early loops. The athlete then maintained that rhythm himself. A quicker group passed in the last loop and provided an external pace anchor; he joined without describing the effort as a grind.
- **Attention and cue:** “Relax. It's marathon pace” was a mental instruction to begin conservatively, not a verified pace zone. In the last loop he focused on how lightly another runner moved, shifted attention and found the quicker rhythm.
- **Strength:** The athlete reports doing **Forge Sculpt Phase 2, Week 1, Day 1** lifting early the same morning, and subjectively feeling unusually strong legs. Garmin has a morning strength activity, but lift choice/sets and whether Sculpt was the phone's selected active program are not verified here. The separately authored Muscle Beach strength blueprint remains distinct. No same-day causal adaptation claim is supported.
- **Recovery:** At approximately 6 AM October 27, Brice reported his legs felt fine while walking to coach Rod. This is a positive next-morning report, not a complete 24–48-hour impact response or medical clearance.

**Current hypothesis, not conclusion:** Rhythmic company, accumulated strength work, fitness and an occasional deliberate attention reset may help Brice sustain a relaxed, faster stride. Without the passing group, a further fade is **unknown**; the measured middle dip alone cannot establish one. He does not want to monitor stride constantly or turn every run into a mechanics drill. A future comparison should ask whether he can notice a modest drift and regain ease during selected runs, including without a pacer, while keeping lower-leg response and effort acceptable. Do not force longer steps or change FORM/Forge prescriptions from this observation.

## October 31 · Miami Tempo, 5 × 8-minute controlled holds

**Source:** Garmin Connect athlete-supplied screenshots, shared November 6 (Overview, Intervals, pace/HR charts and heart-rate zones). **Verification: screenshot-derived lap data, not an imported original FIT.** The activity took place **Saturday, October 31, 2026 at 7:38 AM**, recorded as “Miami - Tempo.” The athlete recalled a roughly 9-mile session with 5 × 8-minute threshold work; the interval screen now confirms that structure. Whether a FIT was sent in an earlier conversation is not established by the currently retrievable study evidence, and no source-file import for this date is documented here.

### Recorded workout

- **Whole outing:** **8.95 miles, 1:12:02 recorded**, **8:03/mi average**, **138 bpm average / 166 bpm maximum**. Garmin labels its primary benefit **Threshold (High Aerobic)**, with **3.8 aerobic / 0.3 anaerobic** training effect. These are watch estimates, not laboratory threshold measurements.
- **Warm-up:** 10:00, 1.16 mi, 8:38/mi. **Work:** five 8:00 runs, **40:00 and 5.40 mi** from displayed rounded lap distances, approximately **7:24/mi work-only mean**. **Recovery:** four 3:00 intervals (12:00 total), displayed 0.32, 0.30, 0.30 and 0.29 mi. **Cool-down:** 10:02, 1.19 mi, 8:26/mi. Subsegment rounded distances sum to 8.96 mi, versus Garmin's 8.95-mile whole-session total; retain the watch's total.
  
| Work rep | Duration | Garmin displayed distance | Displayed average pace |
| --- | ---: | ---: | ---: |
| 1 | 8:00 | 1.07 mi | 7:30/mi |
| 2 | 8:00 | 1.08 mi | 7:24/mi |
| 3 | 8:00 | 1.08 mi | 7:24/mi |
| 4 | 8:00 | 1.11 mi | 7:12/mi |
| 5 | 8:00 | 1.06 mi | 7:34/mi |

**Exposure accounting:** All five work laps averaged faster than the study's 7:42/mi reference. Thus **40:00 of work *in laps whose mean pace* was at or faster than 7:42/mi** is verified. This is **not** 40:00 of measured sample-by-sample residency within that pace band. The 5 × 8-minute structure adds evidence of repeated longer holds and controlled pace access; it does not prove an individually measured lactate threshold, establish complete recovery, or independently dictate next week's training.

**Cardiovascular context:** Garmin-displayed HR zones: Zone 4 (148–166 bpm) **16:01 / 22%**, Zone 3 (130–147) **38:09 / 52%**, Zone 2 (111–129) **17:02 / 23%**, Zone 1 (93–110) **0:22**, Zone 5 **0:00**. These are **whole-session zones including warm-up and recoveries**, not work-only HR. The pace chart visually shows five holds and four recoveries; the maximum pace display of 5:29/mi is not a sustained interval benchmark. Per-rep HR, cadence, step length, ground-contact time, vertical dynamics, original timestamps and seconds-in-pace require the original FIT or equivalent detailed record.

**Continuity note:** This completed Oct 31 session is separate from Oct 26's continuous iRUN effort and Nov 2's 20 × 200 m. It was missing from the current study ledger until the Nov 6 screenshots; there is no evidence in this record proving why a purported earlier FIT attachment was not carried through. Do not omit it from load-stacking reviews, and do not mark it as an athlete-filed FORM completion solely because it appears in this study.

## November 2 · iRUN 20 × 200 m, external rhythm and farther-back arm pull

**Source:** Original athlete-supplied Garmin Forerunner 965 FIT, activity `24946083222` (`24946083222_ACTIVITY.fit`), and Brice's November 3 first-person debrief. The user-supplied planned session was simply **“with iRUN”**: iRUN chooses its own workout, which FORM does not know beforehand. These **20 × 200 m** are the completed group workout, not a retroactive 20-rep FORM prescription or a new plan for any athlete.

### Recorded execution

The activity contains **4.58 mi total**, **31:56.8 Garmin timer time** and **65:56 elapsed clock time** including pauses and recoveries, with 1 mile of warm-up, an additional ~0.16 mi jog and ~0.74 mi cool-down. The original FIT marks 20 short work laps of ~200 m each (individual GPS lap distances range roughly 202–220 m), separated by short recovery/transition lap artifacts and substantial watch-paused intervals. Do **not** treat the 1–7-second transition laps as the full between-rep recovery. Work-lap time is a more reproducible comparison than variable GPS distance over these short repeats.

- **20 × nominal 200 m:** **13:26.49 timed work** over 4.00 km prescribed by the group workout; **40.32 seconds/rep**, equivalent to about **5:24/mi** at nominal 200 m. GPS-reported rep distance sums to approximately 4.14 km and would produce a faster calculated average; this is not the appropriate comparison here.
- **Recoveries:** **1:15 by Brice's report**, supported by the approximately 75-second start-to-start gaps after subtracting the work portions; the watch paused for much of the recoveries. Do not sum watch timer time as if recoveries were continuous running.
- **Work laps in chronological order, seconds:** 45.28, 47.30, 44.98, 44.80, 42.27 / 41.86, 42.89, 39.90, 39.22, 39.17 / 38.82, 38.54, 38.87, 37.03, 38.26 / 37.57, 37.13, 37.15, 37.50, 37.95. The final five are closely grouped; an earlier gradual acceleration was recorded too. It was not described by the athlete as racing or rising effort.

### Moving-record running dynamics during each work lap

The following are **mean device-estimated moving samples** assigned to each work lap using FIT lap start time and timer duration, restricted to speed at least 2.4 m/s and positive cadence. Garmin half-cadence plus fractional cadence gives steps/min; step length /10,000 gives metres; ground contact /10 gives ms; vertical oscillation /100 gives cm. These are not calibrated force or arm-motion measurements. One early lap (rep 2) had only two valid filtered samples, making the first group less reliable than the later groups.

| Work reps | Avg nominal-200 time | Cadence | Step length | Ground contact | Vertical movement | Vertical ratio |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–5 | 44.93 s | ~181 spm | ~1.62 m | ~204 ms | ~9.74 cm | ~6.01% |
| 6–10 | 40.61 s | ~187 spm | ~1.70 m | ~195 ms | ~9.11 cm | ~5.37% |
| 11–15 | 38.30 s | ~192 spm | ~1.75 m | ~191 ms | ~8.76 cm | ~5.03% |
| **16–20** | **37.46 s** | **~195 spm** | **~1.77 m** | **~187 ms** | **~8.47 cm** | **~4.78%** |

Later reps show a small additional rise in cadence and recorded step length and a small drop in contact time alongside increased running speed. This cannot isolate a change in arm mechanics, elastic response, propulsive force or metabolic efficiency. The sample-level record does **not** measure arm-swing range, left/right coordination, ground-reaction force or actual stride symmetry. HR was variable and lagged during short work laps; a session peak of approximately **178 bpm** is not evidence that Brice worked at RPE 8 or raced.

### Athlete's account · retain separately from the metrics

Brice explicitly reports keeping **all 20 reps at RPE 6–7**, never deliberately pushing to 8, never racing another runner and intentionally slowing at points to control foot placement and land safely. The final five repeats were primarily a **rhythm and arm-use lesson**, not a maximal finish.

- **External reference:** He stayed near other runners and matched the ease and cadence of their movement. When left-right arm timing sometimes drifts during relaxed solo running, watching another runner helped him feel the beat.
- **Precise new sensation:** He felt **more propulsion when the arm pulls became wider and reached farther behind him**. This was a perceived change in the arm action, not merely faster arm turnover. No video or force measurement confirms the width, excursion, propulsion mechanism or which portion of the motion made the difference.
- **Concurrent load:** Brice reports performing a **Glute A · Hinge** Forge strength workout the same day. The precise strength loads and their effect on the evening run have not been established. Delayed 24–48-hour lower-leg response after this combined day is not yet reported.

**Current interpretation:** The Nov 2 FIT shows repeatable faster 200 m times at a *reported stable* effort, alongside changes in watch-estimated cadence, step length and contact. The Nov 3 debrief identifies a more specific **perceptual and coordination question** than Oct 26: can an external runner's rhythm help him find a freer arm-leg pattern, and can he own it when alone? **Perceived forward propulsion from the arm pull is the athlete's description; direct arm-generated propulsion is unmeasured.** Faster late reps, warming up, confidence, cueing, general speed-dependent kinematics and group pacing are competing explanations.

**Research boundary:** [Arellano & Kram (2014)](https://pubmed.ncbi.nlm.nih.gov/25031455/) found normal arm swing less energetically costly than several restricted-arm conditions; [Arellano & Kram (2011)](https://pubmed.ncbi.nlm.nih.gov/21316058/) linked natural arm motion with lateral balance. Neither study tested “wider” or more backward arm pulls as a universal improvement. [Li et al. (2026)](https://doi.org/10.3389/fspor.2026.1845590) examined arm-swing modification and whole-body dynamics in **one elite sprinter**; it is hypothesis-generating, not validation of an intervention for this runner or proof that the arms directly pull the body forward.

**Next observation, not a new prescription:** Within already-authorized running, note whether the useful arm rhythm can be recognized and regained **without** tracking another runner, while keeping comfortable shoulder/hand action and the intended effort. If filming a comparable short bout is practical and consented, compare arm travel, torso rotation and leg timing at similar pace; review 24–48-hour lower-leg response after the strength-plus-speed day. Do not deliberately exaggerate arm width, reach behind the body, overstride, increase repetitions or change running/Forge prescriptions on this single session.




## November 5 and 22 · FORM completion backfill (reviewed November 26)

Source: FORM Athlete System, Brice's dated completion receipts and recorded session pieces. The raw original FIT files were not independently reopened during this backfill; the November 22 receipt explicitly documents reconciliation with FIT activity 25162693353. November 5 is a coach import of Garmin splits. Do not treat missing data as zero.

| Date | Work | Exact recorded times (seconds) | Total work | Work distance | Mean work pace |
| --- | --- | --- | --- | --- | --- |
| Nov 5 | 1000/600/400 m × 2 | 208.082 / 120.996 / 79.173 / 205.269 / 120.830 / 76.892 | 13:31.2 | 4.00 km | 5:26/mi |
| Nov 22 | 400/800/1200/800/400 m | 77.527 / 156.107 / 235.989 / 156.065 / 73.627 | 11:39.3 | 3.60 km | 5:13/mi |

- **Nov 5:** 4.54 mi, 31:26 recorded duration; work pace approximately 5:35 / 5:25 / 5:19 / 5:30 / 5:24 / 5:09 per mile. Both sets accelerated over shorter repetitions. No reported RPE, HR, symptom response or recovery duration in receipt.
- **Nov 22:** 6.411 mi, timer 46:58.287, elapsed 1:03:35.452; HR 140 average, 181 maximum. Work mean HR 132/158/166/159/152; work max HR 167/176/181/179/174. Work pace 5:12 / 5:14 / 5:16 / 5:14 / 4:56 per mile. Elapsed recovery 95.663/139.861/222.192/133.790 s, with watch paused for most of each; actual movement unknown. Athlete described relaxed, repeatable efforts, no forcing and good mechanics; near 5:00/mi would have felt like 8/10 (hypothetical; no actual RPE in FORM receipt). No measured per-rep mechanics supplied.
- **Interpretation:** November 5 and November 22 demonstrate access to faster broken running. November 26 adds longer repetitions at a slower pace, not a comparable speed test. Recovery, work durations and effort differ. Lap-average pace exposure is not sample-accurate time at instantaneous pace.

For longer and easier runs from the same audit, see [dated running record](LONG-RUN-COMPARISON.md).

## November 26, 2026 · Speed feels available before its cost settles

Original Garmin activity 25206583542, `25206583542_ACTIVITY.fit`, supplied by the athlete. Work laps (zero-based 3–4, 6–7, 9–10) paired by workout intensity and timer duration. Each pair totals 480 seconds. Pace = timer duration / recorded distance; lap metrics weighted by timer duration. Final-five-minute HR averages 300 one-second samples per rep. Original GPS trace not published.

| Rep | Distance | Pace | Avg / max HR | Final 5-min HR | Power | Contact | Step length | Vertical ratio |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1.268 mi | 6:18/mi | 166 / 177 | 169 | 512 W | 229 ms | 1.44 m | 6.75% |
| 2 | 1.290 mi | 6:12/mi | 176 / 185 | 182 | 521 W | 225 ms | 1.47 m | 6.62% |
| 3 | 1.274 mi | 6:17/mi | 179 / 187 | 183 | 512 W | 227 ms | 1.46 m | 6.69% |

Total: 24:00, 3.832 mi at 6:16/mi rounded; whole outing 8.55 mi, 1:00:38 timer, 1:16:32 elapsed. Inter-rep watch pauses: 94 and 102 seconds, with brief active transitions; separate rest timer reported. End-to-next-start sampled HR: 170 to 117, 182 to 125 bpm. Continuous paused HR unavailable; these are not standardized recovery tests; posture cannot be inferred. Watch temperature 77°F average / 86°F max, not ambient air. Garmin aerobic/anaerobic training effect 4.8/3.3; exercise load 467. Vertical oscillation 9.72/9.76/9.75 cm. Left/right balance unknown.

**Athlete's account:** “I was sitting comfortably at around 6:25, the avg work today felt like a 7 6:10 to 6:05 was closer to an 8 I chose to find something that felt comfortable the hr is just a bit behind has been since the comeback but it is getting much better I think just overtime with training the physiological cost will drop.” Perceived comfortable pace is distinct from measured work mean; 6:05–6:10 is an effort observation, not another timed rep. Assigned range reported as 6:20–6:30/mi.

**Observation:** Pace and device-estimated mechanics were repeatable despite rising HR. Rep three retained nearly the same power and pace as rep one. High final-five-minute HR indicates appreciable cardiovascular demand, not a measured lactate threshold. Athlete experience and device readings are distinct evidence.

**Working hypothesis:** The ability to access and repeat faster movement may be returning ahead of the ability to sustain it with lower cardiovascular cost. The athlete expects cost to fall with training. This is testable, not guaranteed. Temperature, warm-up, hydration, fatigue, sensor quality and recovery format remain competing influences. These metrics do not measure oxygen cost, central adaptation, bone healing or symmetry.

**Longitudinal context:** Oct 13: 7:05, 6:40, 6:48 mile repetitions; Oct 22: 17:23 faster work at 5:49/mi in shorter mixed reps; Oct 31: 40 min at 7:24/mi with jog recoveries. Different workouts demonstrate available capacities, not a like-for-like estimate of fitness improvement.

**Next observation:** Compare another already-planned session at similar pace, duration, recovery format and conditions. Track final-five-minute HR, RPE, pace retention, running dynamics and 24–48-hour lower-leg response (pending). Lower HR at comparable output and effort would support the hypothesis; similar or higher HR would leave it open. No new pace assignment, phase promotion or race forecast.


## November 29 · Full-mile exposure reconciliation

FORM watch-derived mile splits, 14.01 mi in 1:56:58. Miles 10 and 11 are the only full-mile laps within the selected exposure range (7:42/mi or faster): 7:10 (430 s, HR 140), 7:03 (423 s, HR 146). Together 14:13 over two miles, mean 7:06.5/mi. Added once to the road scope; exclude the other full miles and the final partial from this selected metric. No sample-level distribution or mechanical trace available in this receipt. See LONG-RUN-COMPARISON.md and the November 29 field note on the study landing page for the longer-run hypothesis.

Weekly measured selected exposure, Nov 23–29: 24:00 at 6:00–6:59 (three Nov 26 work bouts) and 14:13 at 7:00–7:42 (two Nov 29 miles); total 38:13, five non-overlapping segments. Coverage is not a complete pace histogram. Cumulative through Nov 29: 74 selected segments, 17649.976 s; under 5:00 = 184.937 s, 5:00–5:59 = 3177.879 s, 6:00–6:59 = 5275.160 s, 7:00–7:42 = 9012 s. Half-open boundaries 0/300/360/420/463 seconds per mile; source precision retained, with nominal-distance calculations where supported. Precision correction: Oct 22 mile at 5:59.5 moves its 359.548 s from the 6-minute band to the 5-minute band; this is a classification correction, not new training. No historical whole-run or partial-lap duplication.


## December 3 · Partial watch-lap reconciliation

FORM receipt marked completed for 4 × (600 m + 400 m): 2.48 mi, 780 s, average/max HR 139/176. The lap array has seven work-labelled entries (indices 1, 3, 4, 5, 6, 7, 8), with rounded times 122, 117, 75, 116, 76, 116, 78 s and displayed paces 5:23, 5:11, 4:59, 5:08, 5:02, 5:08, 5:08/mi. Work-labelled time 700 s; missing rep 2. Warm-up-labelled lap 63 s; recorded jog-labelled laps total 14 s; neither establishes actual warm-up/recovery or watch pause duration. Receipt duration and distance are not a full independently verified workout; no structured session pieces, exact lap distances, raw FIT, RPE or mechanics available. No inference about unrecorded work.

For the selected graph, use six unambiguous work laps (indices 1, 3, 5, 6, 7, 8) and nominal distances consistent with assignment and rounded lap distances (600/600/600/400/600/400 m), with pace calculated as recorded seconds × 1609.344 / nominal metres, not rounded to whole seconds. Total 625 s, all in the 300–359 s/mi band. Rep 4 (75 s, displayed 299 s/mi, nominal 400 m estimate 301.752 s/mi) straddles the classification boundary depending on basis and source rounding; retain it in this log but withhold it from the selected graph pending exact lap evidence. Rep 2 is unavailable, not zero. Do not include the whole receipt or warm-up/jog laps as extra exposure. This is nominal-distance segment-average exposure, not instantaneous time at speed.

All selected graph entries recalculated: 80 segments, 18274.976 s through Dec 3; under 5:00 = 184.937 s, 5:00–5:59 = 3802.879 s, 6:00–6:59 = 5275.160 s, 7:00–7:42 = 9012 s. Partial coverage today (six of eight assigned repetitions selected, seven readable work labels). No raw sample distribution.


## December 6 · Three full-mile faster segments

FORM completion read Dec 6, 18:56 Miami time: 10.65 mi / 5188 s, HR 137/169, with full-mile split averages but no structured work pieces or session laps. Miles 4–6: 414/397/395 s (6:54, 6:37, 6:35/mi), HR 151/159/166. Total 1206 s over three adjacent full miles, mean 6:42/mi. No pause/event trace establishes uninterrupted running or exact alignment to the assigned 20-minute bout. Add these three full miles once, not the whole run or final partial. The other seven full miles are slower than the selected range. Sample-based exposure unavailable. Weekly selected exposure Nov 30–Dec 6: 625 s at 5:00–5:59 (six Dec 3 nominal-distance laps, partial coverage) + 1206 s at 6:00–6:59 = 1831 s (30:31), nine segments. Cumulative graph recomputed: 83 segments, 19480.976 s, bands 184.937 / 3802.879 / 6481.160 / 9012 s through Dec 6. The public published singleton was updated and read back; editorial graph committed separately. See LONG-RUN-COMPARISON.md for full-mile sequence and interpretation.


## December 8 · Four threshold work laps

FORM read December 8, 18:13 Miami time. Filed 7.76 mi in 3551 s (59:11), average/max HR 151/189, watch timing, 74°F recorded. Assignment 4 × 6 min at 6:15–6:25/mi, 60 s standing between reps, 20 min warm-up and 15 min cool-down. Four work-labelled laps (1–4): 359/360/360/360 s, displayed lap-average pace 374/374/372/363 s/mi (6:14/6:14/6:12/6:03), lap HR 174/173/174/175. Distances 0.96/0.96/0.97/0.99 mi at rounded source precision. Use source lap pace, not rederived pace from rounded distances; all four are unambiguously in 360–419 s/mi band. Selected work total 1439 s (23:59), four non-overlapping segments; no whole-receipt, warm-up or recovery duplication. Warm-up 1201 s and cool-down 905 s; three intervening jog-labelled laps total 5 s, zero recorded distance, not the prescribed 180 s standing rest. Actual off-timer recovery and posture unknown; no FIT sample trace, mechanics or RPE available. Do not infer actual recovery time or count prescribed rest as measured work.

All 87 selected graph entries independently recalculated: 20919.976 s total (5:48:40 rounded), under 5:00 = 184.937 s, 5:00–5:59 = 3802.879 s, 6:00–6:59 = 7920.160 s, 7:00–7:42 = 9012 s, through December 8. Half-open boundaries 0/300/360/420/463 at source precision; no new sample-based histogram. The 4/4 readable laps permit exposure classification but not a recovery or physiological adaptation claim.


## December 9 · Precision reconciliation of December 8 work

FORM linked FIT-derived lap rows 4/6/8/10 report pace 373.7 / 373.5 / 371.8 / 362.6 s/mi, timer 359/360/360/360 s. These are the same four previously selected pieces; replace the rounded displayed pace values in the graph, not the segments or their duration. Use the recorded decimal lap pace rather than dividing by rounded distance. All four remain in the 360–419 s/mi band; count and cumulative seconds unchanged (87; 20919.976 s). FIT elapsed work-lap times 918/360/360/360 s; inter-rep timer 2/2/1 s versus elapsed 65/67/82 s. Work timer, not elapsed or prescribed recovery, is counted. The first work lap includes excluded elapsed time; uninterrupted running and actual recovery movement remain unknown. The linked lap-mechanics correction is documented in FORM-METHOD-STUDY-20261126.md. No new activity or sample-based histogram.


## December 10 · Five pyramid work laps

FORM read December 10, 18:55 Miami time. Filed 6.36 mi / 2763 s (46:03), HR 129/179; linked FIT-derived run aggregate 2763 s timer and 3915 s elapsed. Filed prescription: 400/800/1200/800/400 m at 5:00–5:06 / 5:04–5:10 / 5:07–5:11 / 5:04–5:10 / 5:00–5:06 per mile. Prescribed standing recoveries 90/120/150/120 s.

| Work | Timer (s) | Recorded pace (s/mi) | HR mean/max | Cadence (spm) | Contact (ms) | Step (m) |
|---|---:|---:|---:|---:|---:|---:|
| 400 m | 78 | 308.5 | 106.6/148 | 185.5 | 195.1 | 1.697 |
| 800 m | 157 | 313.2 | 140.2/157 | 183.7 | 197.1 | 1.679 |
| 1200 m | 241 | 321.8 | 146.4/167 | 181.5 | 199.7 | 1.648 |
| 800 m | 159 | 317.8 | 135.7/162 | 182.9 | 197.8 | 1.643 |
| 400 m | 74 | 292.6 | 148.2/179 | 185.8 | 193.7 | 1.767 |

Use linked work laps 4/6/8/10/12, 709 s (11:49), recorded distances 406.8/806.7/1205.1/805.1/407.1 m. Recorded decimal pace retained, not rederived from rounded distance. Four intervening transition laps contain 1/1/2/2 s timer and 103/158/191/145 s elapsed. Do not infer posture or count elapsed recovery as work; exclude all overlapping mile/km and whole-run totals, warm-up and transitions. No sample histogram. November 22 work timer was 699.315 s; today's linked lap timer is 9.685 s longer. Source timer precision differs; effort and conditions are not matched.

All 92 selected segments recomputed: 21628.976 s, bands 258.937 / 4437.879 / 7920.160 / 9012 s in [0,300), [300,360), [360,420), [420,463) s/mi. Today adds 74 s under 5:00 and 635 s at 5:00–5:59. Week to date: 2148 s over nine pieces. Public published snapshot read back with these totals, through Dec 10; selected segment means, not instantaneous time at pace.


## December 13 · Full-mile exposure; strides not separately measured

FORM receipt: 10.01 mi, 4913 s, HR 145/188. Linked FIT-derived run: 16097.7 m, 4909 s timer, 6014 s elapsed; source scopes differ by four seconds, do not force reconciliation. Full-mile bin 9: 1609.3 m, 446.7 s timer, pace 446.7 s/mi, HR 130, cadence 166.9 spm, contact 258.4 ms, step length 1.251 m; elapsed 826.7 s, so not an uninterrupted effort. This is the only full-mile bin below the 463 s/mi exclusive cutoff. Add once as mixed-pace full-mile exposure, not as a measured stride or continuous work bout. Exclude overlapping km/lap bins, whole receipt and 4.4 m trailing lap. No distinct stride splits or speed sample series in the linked evidence; bridge-stride time, number actually completed and exact time at speed remain unavailable from these measurements, not zero.

Weekly selected exposure Dec 7–13: 2594.7 s (43:14.7), ten segments; 74 / 635 / 1439 / 446.7 s in half-open minute bands. Cumulative graph independently recalculated from all 93 entries: 22075.676 s (6:07:55.676), bands 258.937 / 4437.879 / 7920.160 / 9458.700 s. Through Dec 13. Distinct measured segments, not sample-based time at speed. Graph committed and public projection updated; static website release not performed.


## December 15 · Three measured threshold work laps

FORM read Dec 15, 18:44 Miami. Published 3 × 6 min at 6:10–6:20/mi, 60 s standing recovery, 20 min warm-up and 15 min cool-down. Completion 4.05 mi, 1646 s, HR 148/176; linked FIT-derived aggregate 6524.7 m, 1647 s timer, 2705 s elapsed. Preserve source scopes; do not force a one-second reconciliation. Three work-labelled laps match linked laps 2/4/6 at 360 s each.

| Work rep | Recorded metres | Pace s/mi | Avg / max HR | Cadence spm | Contact ms | Step m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1560.5 | 371.3 | 160.4 / 176 | 174.3 | 225.7 | 1.483 |
| 2 | 1601.6 | 361.7 | 153.4 / 165 | 175.8 | 220.7 | 1.493 |
| 3 | 1597.8 | 362.6 | 166.7 / 171 | 174.2 | 223.8 | 1.510 |

18:00 over 4759.9 m, about 6:05/mi on measured distance. Only rep 1 is literally in band. Recoveries between work laps: 2 s timer each, 63/57 s elapsed; off-timer movement/posture unknown. An additional 2 s timer/44 s elapsed transition follows rep 3. Linked warm-up-labelled lap 83 s timer/625 s elapsed and cool-down 478 s timer/836 s elapsed; neither proves the full assigned dose was performed. No RPE, subsequent recovery or raw sample histogram established. Compared with Dec 8 rep 3 (371.8 s/mi, 360 s, HR 174.3, cadence 173.6, contact 227.1 ms, step 1.484 m), today's first rep shows lower HR at near-matched pace/duration and similar mechanics; different rep order, warm-up recording, sensor/conditions and prior recovery prevent an economy conclusion. Do not infer cause or progress training pace from one pair.

Add exactly three work laps, no overlapping mile/km bins, warm-up, recovery or whole activity. All 96 graph entries independently recalculated: 23155.676 s (6:25:55.676), bands 258.937 / 4437.879 / 9000.160 / 9458.700 s in half-open [0,300), [300,360), [360,420), [420,463) s/mi. Week to date 1080 s over three measured work pieces; through Dec 15. Public pace_exposure updated and read back on published singleton; graph committed separately, no editorial deployment. Selected segment-average exposure is not sample-based time at speed.


## December 16 · Prefer final-work-repetition comparison

Re-read the linked Dec 8 and Dec 15 FIT-derived laps. The stronger descriptive pair is Dec 8 work rep 4 (lap 10) versus Dec 15 work rep 3 (lap 6), both final work repetitions. Both are 360 s at recorded 362.6 s/mi, about 6:03/mi. Mean HR 175.0 versus 166.7 bpm (8.3 bpm lower); cadence 175.7 versus 174.2 spm, contact 220.7 versus 223.8 ms, step length 1.489 versus 1.510 m, device lap temperature 25.0 versus 27.0 C. Retain yesterday's third-to-first comparison as a weaker observation, not the primary matched comparison. Final position is matched, but cumulative preceding work differs (1079 versus 720 s), recorded warm-up timer differs (1201 versus 83 s), and preceding elapsed recovery differs (82 versus 57 s). Device temperature is not independently measured ambient weather. RPE and subsequent recovery unknown; no demonstrated change in physiological economy or mechanical quality. No new work segment: both pieces are already in the graph. Exposure remains 96 segments, 23155.676 s through Dec 15.

## December 17 · Mile assessment, one measured work lap

FORM read December 17, 18:39 Miami. Filed 5.60 mi / 2625 s, average/max HR 129/164; linked FIT-derived aggregate 9019.9 m / 2626 s timer / 4736 s elapsed. The assignment version has 20 min warm-up, one mile at 300–305 s/mi (5:00–5:05) and 15 min cool-down. Filed work summary reports 5:41/mi (exact pace field 341.1 s/mi, 341 s, nominal 1 mi, HR 149). Linked work lap 4 is 1615.2 m / 342 s timer and elapsed, 340.8 s/mi, HR 148.9/159, cadence 181.7 spm, contact 209.4 ms, step 1.543 m, device temperature 23.0 C. Keep the nominal report and linked lap scopes distinct; do not force agreement at subsecond precision or claim a certified mile time. Literal target comparison 0/1, approximately 36 s/mi slower than the slow edge. No filed RPE, verified maximal effort, HR trust assessment or subsequent recovery; one assessment is not a physiological ceiling. The earlier Oct 22 work mile at 359.5 s/mi offers historical context, not a matched maximal test.

The session-lap summary labels warm-up 1201 s and cool-down 1083 s, but off-timer movement is unknown. Only work lap 4 enters selected exposure, once, using recorded 342 s timer and 340.8 s/mi; exclude overlapping mile 3/km 5, partial laps, warm-up/cool-down and whole activity. No raw speed sample histogram. All 97 selected graph entries independently recalculated from source precision: 23497.676 s (6:31:37.676), bands 258.937 / 4779.879 / 9000.160 / 9458.700 s in half-open [0,300), [300,360), [360,420), [420,463) s/mi. Week to date 1422 s over four measured work pieces. Graph committed and read back; published singleton pace_exposure updated and read back, through Dec 17. Segment-average exposure, not time at instantaneous speed. No editorial website deployment.


## December 18 · Faster without chasing pace

Garmin Forerunner 965 summary: 13.0 km (8.08 mi), 3496 s (58:16), approximately 7:13/mi, HR 154 average / 176 maximum. Source: connector summary and athlete-supplied screenshot of eight full-mile pace/HR averages; no original FIT or linked lap mechanics examined. Road outing in company for part of the run, then continued independently; no synchronized companion comparison. Brice reports running by feel, being surprised to see 7:00/mi, and finding that pace continued to fall at a comfortable, enjoyable effort. No numeric RPE, reliable sample-level HR, ground contact, step length, vertical dynamics, conditions or next-day leg response available. Do not infer recovery or a clinical finding.

| Mile | Pace /mi | Mean HR bpm |
| ---: | ---: | ---: |
| 1 | 7:56 | 152 |
| 2 | 7:40 | 159 |
| 3 | 7:20 | 153 |
| 4 | 7:22 | 150 |
| 5 | 7:00 | 154 |
| 6 | 6:57 | 156 |
| 7 | 6:45 | 154 |
| 8 | 6:47 | 158 |

First four full miles: 30:18, 7:34.5/mi, ~153.5 bpm, time-weighted from rounded split averages. Last four: 27:29, 6:52.25/mi, ~155.5 bpm. The second four averaged 42.25 seconds/mile faster at about 2 bpm higher HR. Last two: 6:46/mi, 156 bpm average. Miles 3/5/7 at 7:20/7:00/6:45 and 153/154/154 bpm show faster movement at similar displayed HR within the outing. The athlete did not prescribe a faster finish. The full-mile sums are 3467 s; the remaining distance/timing difference is not assigned a pace or included in selected exposure. Different terrain, warm-up, conditions and signal quality prevent physiological economy or low-aerobic classification from one outing.

Longitudinal comparison: Dec 6 full miles 4–6 averaged 6:42/mi and about 159 bpm, with HR rising 151/159/166 (different workout and earlier position). Dec 8 versus Dec 15 final six-minute work laps both recorded 362.6 s/mi; mean HR 175.0 vs 166.7 bpm. The latter is a stronger pace-duration pair, but preceding work and warm-up differ. Dec 18 adds subjective ease and within-run pace/HR evidence, not a directly matched fitness test. The Dec 17 mile assessment was 340.8 s/mi on the linked work lap; maximal effort was not established. Brice suspects a next-day priming effect from the benchmark. Research describes acute priming with variable outcomes depending on intensity and recovery, not proof of a next-day mile-test benefit ([Goulding et al., 2023](https://doi.org/10.1007/s40279-023-01832-1)). Preserve as an open question: compare ordinary subsequent runs after a suitable benchmark and after normal training, at comparable effort, duration, course, weather and recovery. Do not add a hard session, alter easy limits or prescribe maximal tests to athletes based on this report.

Long-term personal goal: enjoy 6:30/mi at a genuinely comfortable aerobic effort for longer. A pace goal, not a present Zone 2 classification. Repeat comparable observations and retain lower-leg response; no physiological threshold or new prescription asserted.

Only full miles 2–8 qualify under the existing exclusive 463 s/mi cutoff: 460/440/442/420/417/405/407 s, 2991 s (49:51), seven non-overlapping segment means from rounded screenshot paces. Mile 1 (476 s) and trailing partial excluded. Add once; do not also count whole activity, overlapping km, or estimate instantaneous time at speed. Increment: 1229 s at 6:00–6:59, 1762 s at 7:00–7:42. Cumulative through Dec 18: 104 segments, 26488.676 s (7:21:28.676); bands [0,300), [300,360), [360,420), [420,463) are 258.937 / 4779.879 / 10229.160 / 11220.700 s. Week to date Dec 14–18: 4413 s (1:13:33) across eleven segments. These are editorial graph totals only, not a new database receipt or published snapshot refresh.
