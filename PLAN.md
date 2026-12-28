# Fırtına Kurtarma: plan

28 Aralık 2026. İhsan'ın sözü: "Full odaklan. Plandan devam. Gerçekten kaliteli olsun. Şaşırt beni."
Bu plan bağlayıcıdır. Değişirse en alttaki "Değişenler"e neden yazılır.

## 1. Tek cümle
Gece, fırtına, dev dalgalar. Küçük kurtarma teknen Poyraz ile projektörünü tutup denizdekileri bul, fenere geri getir.

## 2. Oyuncu ne hissedecek
Dalganın tepesine tırmanırken gaza asılmak, tepede bir an havada kalmak, çukura çakılmak. Karanlıkta küçücük bir ışık görmek. En sonda gün doğarken susmak.

## 3. Çekirdek döngü
Ara (projektör, şimşek, düdük) → yaklaş (dalgaya göre) → yavaşla, al → doldukça ağırlaş → fenere dön → bırak → yeni sefer daha sert.

## 4. Kurallar
| Şey | Nasıl |
|---|---|
| Sür | W/S gaz ve geri, A/D dümen. Yokuş yukarı yavaşlar, dalganın sırtından kayınca hızlanır |
| Projektör | Fare neredeyse ışık orada |
| Düdük | Boşluk. Yakındaki kazazede ıslıkla cevap verir, yönü görünür. 6 saniye bekler |
| Şimşek | Bütün denizi bir an aydınlatır, kazazedeyi ele verir |
| Alma | 9 metreden yakın ve yavaşken 1,5 saniyede tekneye çıkar |
| Hasar | Kaya, enkaz, dev dalgayı yandan yemek. Yaklaşma hızına göre, bekleme süreli |
| Dev dalga | Önce telsiz uyarır, ok yönünü gösterir. Burnunu çevirirsen üstünden aşarsın, yandan yersen ağır hasar |
| Güç | Kazazedenin gücü zamanla azalır, biterse kaybedilir |

## 5. Akış (6-8 dakika)
1. **Açılış:** oyun sahnesinin üstünde menü, tekne dalgada.
2. **Sefer 1:** 3 kişi, yakın. Öğretir.
3. **Sefer 2:** 4 kişi, kayalıkların arası. Dalga büyür, ilk dev dalga.
4. **Sefer 3:** 5 kişi, batan yük gemisinin çevresi. Yangın, konteynerler, art arda dev dalgalar.
5. **Şafak:** son kişi fenere inince fırtına diner, gün doğar, deniz durulur. Sonuç ekranı.
Tekne batarsa o seferin başından tekrar.

## 6. Gözü kandıran hileler
| Öge | Hile |
|---|---|
| Deniz | 6 Gerstner dalgası vertex shader'da; ince kıpırtı kayan kabartma dokusu |
| Tekne yüzmesi | Aynı 6 dalga işlemcide, teknenin 6 noktasında |
| Dev dalga | Tek bir kayan tepe formülü, iki yerde aynı |
| Kıyı köpüğü, liman sakinliği | Açılışta bir kez hesaplanan kıyı mesafesi haritası. Hem köpük, hem dalganın sönmesi, hem çarpışma oradan |
| Tekne izi | Suya damga basan iz dokusu |
| Yağmur | Ekran kartında dönen çizgiler; projektörün içine girince parlar |
| Işık huzmesi | İçi boş koni, kenarı yumuşak. Sudaki parlama formülle |
| Yansıma | İkinci çizim yok. Gökyüzü ve lambalar formülle yansır |
| Ses | Hepsi kodla: rüzgâr, motor, gök gürültüsü, düdük, müzik |
| Modeller | Hepsi kodla: tekne, fener, kaya, gemi, insanlar |

## 7. Teknik
Three.js 0.180, WebGLRenderer. Dış dosya yok, sonuç tek `oyun.html`; çift tıkla açılır.
Fizik saniyede 120 adım, çizim ara konumdan. Hedef Intel UHD'de 60 kare. Çözünürlük kare süresine göre kendini ayarlar.
Son işlem tek geçiş: parlama, ACES, renk, kenar karartma, camdaki damlalar.

## 8. Bitti sayılması için
- [x] Baştan şafağa kadar oynandı (deneme sürücüsü, 442 sn, 7 kurtulan)
- [x] Tekne batınca sefer baştan başlıyor
- [x] Konsolda hata yok
- [x] Kare hızı: 60 (1348x672, ölçek 1, ekran kartı 9-12 ms)
- [x] Ekran görüntüsü referansla (RNLI Severn fotoğrafı) yan yana bakıldı, geride kalan yer bir tur düzeltildi

## Değişenler
- 28 Aralık: İhsan referanssız tekneyi beğenmedi. Tekne RNLI Severn sınıfı ölçüleriyle yeniden yapıldı; 3 kişilik mürettebat, radar haritası (H büyütür), rüzgâr oku ve su tozu eklendi. Referans kasırga oyunundan gerçek tekneye değişti.
