// app/qrcode.tsx

import * as MediaLibrary from 'expo-media-library';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { ArrowLeft, Hash, Heart, ImageDown, Share2 } from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

export default function QRCodeScreen() {
  const { token, nome, numero_convite, mesa_numero, mesa_capacidade, mesa_descricao } = useLocalSearchParams<{
    token: string;
    nome: string;
    numero_convite?: string;
    mesa_numero?: string;
    mesa_capacidade?: string;
    mesa_descricao?: string;
  }>();

  const qrRef = useRef<any>(null);
  const qrViewRef = useRef<any>(null);
  const [compartilhando, setCompartilhando] = useState(false);
  const [capturando, setCapturando] = useState(false);
  const [capturedUri, setCapturedUri] = useState<string | null>(null);

  if (!token) {
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'white' }}>
        <Text style={{ color: '#9ca3af' }}>Token inválido.</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: '#f43f5e', fontWeight: '600' }}>Voltar</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleCapturar = useCallback(async () => {
    if (capturando || !qrViewRef.current) return;
    setCapturando(true);

    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Precisamos de acesso à galeria para guardar a captura.');
        return;
      }

      const uri = await captureRef(qrViewRef, {
        format: 'png',
        quality: 1,
      });

      if (!uri) throw new Error('Não foi possível capturar o QR Code.');

      await MediaLibrary.saveToLibraryAsync(uri);
      setCapturedUri(uri);
      Vibration.vibrate(60);
      Alert.alert('✓ Captura guardada', 'O QR Code foi guardado na galeria.');
    } catch (erro: any) {
      Alert.alert('Erro', erro.message || 'Não foi possível capturar o QR Code.');
    } finally {
      setCapturando(false);
    }
  }, [capturando]);

  const handleCompartilharCaptura = useCallback(async () => {
    if (!capturedUri) {
      Alert.alert('Nenhuma captura', 'Faça uma captura antes de compartilhar.');
      return;
    }
    try {
      await Sharing.shareAsync(capturedUri, { dialogTitle: 'Compartilhar captura' });
    } catch (erro: any) {
      Alert.alert('Erro', erro.message || 'Não foi possível compartilhar a captura.');
    }
  }, [capturedUri]);

  const compartilharQRCode = async () => {
    try {
      setCompartilhando(true);

      const disponivel = await Sharing.isAvailableAsync();
      if (!disponivel) {
        Alert.alert('Indisponível', 'Compartilhamento não está disponível neste dispositivo.');
        return;
      }

      const base64: string = await new Promise((resolve, reject) => {
        if (!qrRef.current?.toDataURL) {
          reject(new Error('QR Code ainda não está pronto.'));
          return;
        }
        qrRef.current.toDataURL((data: string) => resolve(data));
      });

      const dataURI = `data:image/png;base64,${base64}`;
      await Sharing.shareAsync(dataURI, {
        mimeType: 'image/png',
        UTI: 'public.png',
        dialogTitle: `Convite de ${nome}`,
      });
    } catch (erro: any) {
      Alert.alert('Erro', erro.message ?? 'Não foi possível compartilhar.');
    } finally {
      setCompartilhando(false);
    }
  };

  const temMesa = mesa_numero && mesa_numero !== 'Sem mesa';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={{
          flexDirection: 'row', alignItems: 'center',
          paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8,
        }}>
          <TouchableOpacity onPress={() => router.back()} style={{ padding: 8, marginLeft: -8, marginRight: 8 }}>
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1f2937', flex: 1 }} numberOfLines={1}>
            Convite Digital
          </Text>
        </View>

        {/* Cartão do convite */}
        <View style={{
          marginHorizontal: 20, marginTop: 12,
          borderRadius: 24, overflow: 'hidden',
          borderWidth: 1, borderColor: '#fce7f3',
          backgroundColor: 'white',
          shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, elevation: 3,
        }}>

          {/* Topo rosa */}
          <View style={{ backgroundColor: '#f43f5e', paddingVertical: 32, paddingHorizontal: 24, alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Heart size={14} color="white" fill="white" />
              <Text style={{ color: 'white', fontSize: 11, fontWeight: '600', letterSpacing: 3, textTransform: 'uppercase', opacity: 0.9 }}>
                Você está convidado
              </Text>
              <Heart size={14} color="white" fill="white" />
            </View>

            {/* Nome */}
            <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold', textAlign: 'center' }}>
              {nome}
            </Text>

            {/* Número do convite */}
            {!!numero_convite && (
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: 5,
                marginTop: 8,
                backgroundColor: 'rgba(255,255,255,0.2)',
                paddingHorizontal: 12, paddingVertical: 5,
                borderRadius: 99,
              }}>
                <Hash size={12} color="white" />
                <Text style={{ color: 'white', fontSize: 13, fontWeight: '600' }}>
                  Convite nº {numero_convite}
                </Text>
              </View>
            )}

            {/* Mesa */}
            {temMesa && (
              <View style={{ marginTop: 12, alignItems: 'center' }}>
                <Text style={{ color: 'white', fontSize: 14, opacity: 0.9 }}>Mesa {mesa_numero}</Text>
                {!!mesa_capacidade && mesa_capacidade !== '0' && (
                  <Text style={{ color: 'white', fontSize: 12, opacity: 0.8, marginTop: 4 }}>
                    {mesa_capacidade} pessoa{parseInt(mesa_capacidade) !== 1 ? 's' : ''}
                  </Text>
                )}
                {!!mesa_descricao && (
                  <Text style={{ color: 'white', fontSize: 12, opacity: 0.8, marginTop: 4 }}>
                    {mesa_descricao}
                  </Text>
                )}
              </View>
            )}
          </View>

          {/* Área do QR Code */}
          <View style={{ alignItems: 'center', paddingVertical: 32, paddingHorizontal: 24, backgroundColor: 'white' }}>
            <View
              ref={qrViewRef}
              style={{
                backgroundColor: 'white', padding: 16, borderRadius: 20,
                borderWidth: 1, borderColor: '#f3f4f6', elevation: 4,
              }}
            >
              <QRCode
                value={token}
                size={200}
                color="#1f2937"
                backgroundColor="white"
                getRef={(ref) => { qrRef.current = ref; }}
              />
            </View>

            {/* Token legível */}
            <View style={{
              marginTop: 24, backgroundColor: '#f9fafb',
              borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12,
              width: '100%',
            }}>
              <Text style={{ color: '#9ca3af', fontSize: 11, textAlign: 'center', marginBottom: 4 }}>
                Código de verificação
              </Text>
              <Text style={{ color: '#6b7280', fontSize: 10, textAlign: 'center', fontFamily: 'monospace' }} selectable>
                {token}
              </Text>
              {numero_convite ? (
                <View style={{ marginTop: 12, alignItems: 'center' }}>
                  <Text style={{ color: '#9ca3af', fontSize: 11, textAlign: 'center', marginBottom: 4 }}>
                    Número do convite
                  </Text>
                  <Text style={{ color: '#6b7280', fontSize: 14, fontWeight: '700', textAlign: 'center' }}>
                    {numero_convite}
                  </Text>
                </View>
              ) : null}
            </View>

            <Text style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', marginTop: 20, lineHeight: 20 }}>
              Apresente este QR Code na entrada do evento para realizar o check-in.
            </Text>
          </View>

          {/* Rodapé decorativo */}
          <View style={{
            borderTopWidth: 1, borderTopColor: '#fce7f3',
            paddingVertical: 16, alignItems: 'center',
            backgroundColor: 'white',
          }}>
            <Text style={{ color: '#fda4af', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase' }}>
              ✦  Celebração  ✦
            </Text>
          </View>
        </View>

        {/* Secção de captura */}
        <View style={{ paddingHorizontal: 20, marginTop: 28, marginBottom: 20 }}>
          <View style={{
            backgroundColor: '#f9fafb', borderRadius: 20, padding: 16,
            borderWidth: 1, borderColor: '#fce7f3',
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={{ color: '#1f2937', fontSize: 16, fontWeight: '700' }}>Captura de Ecrã</Text>
                <Text style={{ color: '#9ca3af', fontSize: 13, marginTop: 4 }}>
                  Guarde e compartilhe o seu convite
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <TouchableOpacity
                  onPress={handleCapturar}
                  disabled={capturando}
                  style={{
                    width: 48, height: 48,
                    backgroundColor: capturando ? '#fda4af' : '#f43f5e',
                    borderRadius: 16, alignItems: 'center', justifyContent: 'center',
                  }}
                  activeOpacity={0.8}
                >
                  {capturando
                    ? <ActivityIndicator size="small" color="white" />
                    : <ImageDown size={20} color="white" />
                  }
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleCompartilharCaptura}
                  disabled={!capturedUri}
                  style={{
                    width: 48, height: 48,
                    backgroundColor: capturedUri ? '#fce7f3' : '#f3f4f6',
                    borderRadius: 16, alignItems: 'center', justifyContent: 'center',
                  }}
                  activeOpacity={0.8}
                >
                  <Share2 size={20} color={capturedUri ? '#f43f5e' : '#d1d5db'} />
                </TouchableOpacity>
              </View>
            </View>

            {capturedUri ? (
              <Image
                source={{ uri: capturedUri }}
                style={{ width: '100%', height: 140, borderRadius: 14, backgroundColor: '#f3f4f6' }}
              />
            ) : (
              <View style={{
                width: '100%', height: 140, borderRadius: 14,
                backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center',
              }}>
                <ImageDown size={24} color="#d1d5db" />
                <Text style={{ color: '#9ca3af', fontSize: 12, marginTop: 8, textAlign: 'center' }}>
                  Nenhuma captura disponível
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}