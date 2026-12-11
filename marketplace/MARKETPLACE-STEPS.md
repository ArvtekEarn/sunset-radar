# Optional: submit Sunset Radar to the Atlassian Marketplace (Codegeist bonus "Best Marketplace published app")

**What it gives you:** a second bonus ticket ($1,500 × 6 winners). The rules only need the app **submitted for listing**
and the **review ticket link** on Devpost; approval is not needed. A Marketplace listing is also the money path after
the contest. **Cost: about 30 min on the laptop**, best done right after step 3 of HIS-STEPS (Forge already installed).
Deadline: before you submit on Devpost (Tue 22 Dec 21:00 CET).

**Before you decide (in your name):**
- The vendor account is free and public, named **Arvtek** (like Fab). Publishing it accepts the **Marketplace Partner
  Agreement** in your name, and the vendor profile shows a contact email publicly: use a non-personal address if you have one.
- Atlassian may ask for a **payment method** on the developer space's billing account before you can publish it.
  Forge usage within the free threshold costs $0 (not verified whether a card is mandatory: you'll see it at M3).
  If it asks for a card and you don't want that, stop there: nothing is lost.
- **After** submitting, Atlassian opens a **Partner Verification** ticket: identity form + security questionnaire +
  ID and selfie (Stripe), within 14 days, and it asks for business details (name, address, registration or tax number).
  Needed for **approval**, not for the bonus. If you skip it, the listing is rejected later; the bonus rule only asks
  for the review ticket link. A free app brings no income, so no tax status is needed for it.

**Why a second copy of the app:** an app submitted for listing can no longer be shared by installation link (Atlassian
docs), and judges need that link. So you keep the app from HIS-STEPS for the judges and register a copy for the listing.

---

**M1. 💻 Second copy (5 min, mostly waiting).** In the same terminal as HIS-STEPS step 3, paste:
```
cd .. && git clone https://github.com/ArvtekEarn/sunset-radar.git sunset-radar-marketplace && cd sunset-radar-marketplace && npm install && forge register "Sunset Radar Marketplace" && forge deploy -e production
```
If it asks for a developer space, pick the same one as for step 3.
You should see: a "deployed" line for the production environment.

**M2. 💻 Turn on sharing for the copy (3 min).** developer.console.atlassian.com → **Sunset Radar Marketplace** →
*Distribution* → *Edit* → sharing **on**. For the form, the privacy policy link is:
```
https://arvtekearn.github.io/sunset-radar/privacy.html
```
(data questions: same answers as step 5 of HIS-STEPS) → *Save*.
You should see: an installation link on the Distribution page (you don't need this one).

**M3. 💻 Make the developer space public as "Arvtek" (4 min).** developer.console.atlassian.com → your developer
space → *Settings*. If the *Billing account* section asks you to set up billing, decide here (see above).
Then *Make public on Marketplace* → *Review & publish* → name:
```
Arvtek
```
→ tick the Partner Agreement → *Accept & publish*.
You should see: "public" with a link to your vendor profile.

**M4. 💻 Create the listing (15 min).** marketplace.atlassian.com → your profile menu → manage your partner account
(Arvtek) → *Publish a new app* (wording may differ) → Forge app → choose **Sunset Radar Marketplace** → payment
model **Free**. Then fill each field by copying from `marketplace/LISTING.md` (open it on GitHub:
github.com/ArvtekEarn/sunset-radar/blob/main/marketplace/LISTING.md) and upload the images from `marketplace/assets/`
(download the folder from GitHub, or earn can send you the files).
The **Privacy & Security** tab and the scope/host questions: copy from `marketplace/PRIVACY-SECURITY.md`; the
✋ lines are yours (security contact email, GDPR role).
→ *Submit*.
You should see: a submission confirmation, and an email from Atlassian with a review ticket (a link to the Developer
and Marketplace Support portal, ticket key like AMKT-…).

**M5. 📱 Give earn the ticket link (1 min).** Paste it on Devpost under the bonus prize write-up (step 6 of HIS-STEPS),
and send it to earn so it can follow the review.

If anything shows an error or a form asks for something not covered here: screenshot it to earn and stop.
