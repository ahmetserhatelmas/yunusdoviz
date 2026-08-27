import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '../components/AppHeader';
import { colors } from '../theme';

export function LegalNoticeScreen() {
  return (
    <View style={styles.screen}>
      <AppHeader title="Yasal Uyarı" showBack />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.heading}>YASAL UYARI</Text>
        <Text style={styles.para}>
          Burada yer alan döviz kurları ve altın fiyatları bilgi amaçlıdır. Yayınlanan bilgiler
          yatırım danışmanlığı kapsamında değildir. Bu nedenle, yalnızca burada yer alan bilgilere
          dayanılarak yatırım kararı verilmesi beklentilerinize uygun sonuçlar doğurmayabilir. Bu
          uygulamada yer alan ve Yunus Döviz tarafından derlenmiş olan her türlü bilgi, şekil,
          şema, tahmin ve tavsiyeler ile görüşler önceden haber verilmeksizin değiştirilebilir. Bu
          uygulamada yer alan her türlü bilgi, değerlendirme, yorum ve istatistik şekil ve değerler
          yatırımcıyı bilgilendirmeye yönelik olup, hiçbir şekilde herhangi bir kıymetli madenin
          ve/veya dövizin alım-satım teklifi ve/veya taahhüdü anlamına gelmemektedir.
        </Text>
        <Text style={styles.para}>
          Kurlar datshop.com.tr canlı yayınından alınır. Gerek uygulama üzerindeki, gerekse uygulama
          içinde kullanılan kaynaklardaki hata ve eksikliklerden; burada yer alan bilgi,
          değerlendirme, yorum ve istatistik şekil ve değerlerin kullanımı sonucunda ortaya
          çıkabilecek veya uygulamadaki bilgilerin kullanılması sonucunda yatırımcıların
          uğrayabilecekleri doğrudan ve/veya dolaylı zararlardan, kâr yoksunluğundan, manevi
          zararlardan ve üçüncü kişilerin uğrayabileceği zararlardan Yunus Döviz hiçbir şekilde
          sorumlu tutulamaz.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { paddingHorizontal: 22, paddingTop: 28, paddingBottom: 40 },
  heading: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 0.4,
    marginBottom: 20,
  },
  para: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
    marginBottom: 18,
  },
});
