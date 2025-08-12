import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, FlatList, TouchableOpacity, Modal, ScrollView, KeyboardAvoidingView, Platform, ImageBackground } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const API_URL = 'https://api-mural.onrender.com/recados';

const MuralRecados = () => {
  // states para os recados e ordenação
  const [recados, setRecados] = useState([]);
  const [sortAsc, setSortAsc] = useState(true);
  const [loading, setLoading] = useState(true);

  // states p/ o formulário e modal
  const [modalVisible, setModalVisible] = useState(false);
  const [autor, setAutor] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [sending, setSending] = useState(false);

  // buscando recados da api
  const fetchRecados = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`Erro ${response.status}`);
      const data = await response.json();
      setRecados(data);
    } catch (error) {
      console.error('Erro ao buscar recados:', error);
      Alert.alert('Erro', 'Não foi possível carregar os recados.');
    } finally {
      setLoading(false);
    }
  };

  // data certinha
  const formatDate = (iso) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // cor do post-it 
  const pickColorClass = (index) => {
    const cores = ['white', 'pink', 'blue'];
    return cores[(index + 1) % cores.length];
  };

  // ordenar recados
  const sortedRecados = [...recados].sort((a, b) => {
    const aa = (a.autor || '').toLowerCase();
    const bb = (b.autor || '').toLowerCase();
    return sortAsc ? aa.localeCompare(bb) : bb.localeCompare(aa);
  });

  // enviar novo recado
  const handleEnviarRecado = async () => {
    if (!autor.trim() || !mensagem.trim()) {
      Alert.alert('Atenção', 'Por favor, preencha seu nome e a mensagem.');
      return;
    }

    setSending(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autor, mensagem }),
      });

      if (!response.ok) throw new Error(`Erro ${response.status}`);

      Alert.alert('Sucesso!', 'Seu recado foi publicado no mural.');
      setAutor('');
      setMensagem('');
      setModalVisible(false);
      fetchRecados();
    } catch (error) {
      console.error('Erro ao enviar recado:', error);
      Alert.alert('Erro', 'Não foi possível enviar seu recado. Tente novamente.');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    fetchRecados();
  }, []);

  const renderItem = ({ item, index }) => (
    <View style={[styles.postit, styles[`postit${pickColorClass(index)}`]]}>
      <Text style={styles.postitAutor}>{item.autor || 'Anônimo'}</Text>
      <Text style={styles.postitMensagem}>{item.mensagem || ''}</Text>
      <Text style={styles.postitData}>Postado em: {formatDate(item.data_criacao)}</Text>
    </View>
  );

  return (
    <ImageBackground
      source={{ uri: 'https://i.pinimg.com/736x/d2/cc/f6/d2ccf603a2a792401e44fe4742c5a67b.jpg' }}
      style={styles.container}
    >
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.title}>Mural de avisos</Text>

        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => setSortAsc(!sortAsc)}
          >
            <Text>{sortAsc ? 'Ordenar A→Z' : 'Ordenar Z→A'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={fetchRecados}
          >
            <Text>Atualizar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Lista de recados */}
      {loading ? (
        <View style={styles.placeholderContainer}>
          <Text style={styles.placeholderText}>Carregando recados...</Text>
        </View>
      ) : recados.length === 0 ? (
        <View style={styles.placeholderContainer}>
          <Text style={styles.placeholderText}>Nenhum recado encontrado.</Text>
        </View>
      ) : (
        <FlatList
          data={sortedRecados}
          renderItem={renderItem}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={styles.listContent}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
        />
      )}

      {/* Botão flutuante */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>

      {/* Modal do formulário */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <ScrollView contentContainerStyle={styles.modalScrollView}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Novo Recado</Text>

              <Text style={styles.label}>Autor:</Text>
              <TextInput
                style={styles.input}
                placeholder="Seu nome"
                value={autor}
                onChangeText={setAutor}
              />

              <Text style={styles.label}>Mensagem:</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Escreva seu recado aqui"
                value={mensagem}
                onChangeText={setMensagem}
                multiline
                numberOfLines={4}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.buttonText}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, styles.submitButton]}
                  onPress={handleEnviarRecado}
                  disabled={sending}
                >
                  <Text style={styles.buttonText}>
                    {sending ? 'Enviando...' : 'Publicar'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    resizeMode: 'cover',
    justifyContent: 'center',
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    textAlign: 'center',
    backgroundColor: '#f4c2d7',
    color: '#6b2a4d',
    padding: 12,
    borderRadius: 18,
    marginBottom: 18,
    overflow: 'hidden',
    shadowColor: 'rgba(107, 42, 77, 0.35)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 3,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginBottom: 12,
  },
  controlButton: {
    padding: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    shadowColor: 'rgba(0, 0, 0, 0.15)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 2,
  },
  listContent: {
    paddingBottom: 80,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  postit: {
    width: '48%',
    padding: 12,
    borderRadius: 12,
    minHeight: 160,
    shadowColor: 'rgba(0, 0, 0, 0.15)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 5,
    marginBottom: 14,
    transform: [{ rotate: '0deg' }],
  },
  postitwhite: {
    backgroundColor: '#ffffff',
  },
  postitpink: {
    backgroundColor: '#e2b3ff',
  },
  postitblue: {
    backgroundColor: '#b1e5ff',
  },
  postitAutor: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  postitMensagem: {
    fontSize: 14,
    marginBottom: 8,
    flex: 1,
  },
  postitData: {
    fontSize: 12,
    opacity: 0.7,
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  placeholderText: {
    fontSize: 16,
    textAlign: 'center',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#d87aa6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: 'rgba(216, 122, 166, 0.8)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 5,
    zIndex: 1000,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  modalScrollView: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: 18,
    padding: 20,
    shadowColor: 'rgba(0, 0, 0, 0.25)',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 30,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#6b2a4d',
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    fontSize: 14,
    backgroundColor: 'white',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    padding: 12,
    borderRadius: 14,
    minWidth: 100,
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: '#d87aa6',
  },
  cancelButton: {
    backgroundColor: '#eee',
  },
  buttonText: {
    fontWeight: '600',
    color: 'white',
  },
});

export default MuralRecados;