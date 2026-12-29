package br.com.dobradinha.jogo;

import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.util.Properties;

/**
 * Jogo baixado da internet. Só Java puro, para dar para testar fora do Android.
 *
 * versao.txt tem duas linhas: "numero casca sha256 nome" e a assinatura dela em hexadecimal, feita com a chave do APK.
 * Só entra um jogo mais novo que o do APK, assinado, inteiro e que esta casca saiba abrir. Se ele não conseguir
 * ligar em duas tentativas, é descartado e volta o que veio no APK.
 */
class Atualiza {
    private static final int LIMITE = 8 << 20, TENTATIVAS = 2;
    private final File arquivo, estado;
    private final int casca;
    private final PublicKey chave;
    private final String[] fontes;
    private int aberto;

    Atualiza(File pasta, int casca, PublicKey chave, String... fontes) {
        arquivo = new File(pasta, "jogo.bin"); estado = new File(pasta, "jogo.txt");
        this.casca = casca; this.chave = chave; this.fontes = fontes;
    }

    /** O jogo baixado, ou null para usar o do APK. Conta uma tentativa até confirma(). */
    synchronized byte[] abre() {
        aberto = 0;
        if (!arquivo.exists()) return null;
        try {
            Pacote p = guardado();
            if (p == null) { arquivo.delete(); return null; }
            Properties e = le();
            if (num(e, "boa") != p.numero) {
                int n = num(e, "tentando") == p.numero ? num(e, "vezes") : 0;
                if (n >= TENTATIVAS) { e.setProperty("ruim", "" + p.numero); grava(e); arquivo.delete(); return null; }
                e.setProperty("tentando", "" + p.numero); e.setProperty("vezes", "" + (n + 1)); grava(e);
            }
            aberto = p.numero;
            return p.html;
        } catch (Exception e) { return null; }
    }

    /** O jogo aberto ligou direito. */
    synchronized void confirma() {
        if (aberto == 0) return;
        try { Properties e = le(); if (num(e, "boa") != aberto) { e.setProperty("boa", "" + aberto); grava(e); } } catch (IOException e) { }
    }

    /** Procura e guarda uma versão nova. Devolve o nome dela, ou null se não há nada a trocar. Usa a rede: nunca na thread da tela. */
    String busca() {
        for (String fonte : fontes) try {
            byte[] v = baixa(fonte + "versao.txt", 4096);
            Pacote p = confere(v);
            if (p == null) continue;
            synchronized (this) { if (p.numero <= atual() || num(le(), "ruim") == p.numero) return null; }
            byte[] html = baixa(fonte + "index.html", LIMITE);
            if (!p.sha.equals(hex(MessageDigest.getInstance("SHA-256").digest(html)))) continue;
            synchronized (this) {
                File novo = new File(arquivo.getPath() + ".novo");
                try (FileOutputStream o = new FileOutputStream(novo)) {
                    o.write(v.length >> 8); o.write(v.length); o.write(v); o.write(html); o.getFD().sync();
                }
                if (!novo.renameTo(arquivo)) { novo.delete(); return null; }
            }
            return p.nome;
        } catch (Exception e) { /* sem rede ou fonte fora do ar: tenta a próxima */ }
        return null;
    }

    private int atual() { try { Pacote p = guardado(); return p == null ? casca : p.numero; } catch (Exception e) { return casca; } }

    private Pacote guardado() throws Exception {
        if (!arquivo.exists() || arquivo.length() > LIMITE + 8192) return null;
        byte[] v, html;
        try (DataInputStream i = new DataInputStream(new FileInputStream(arquivo))) {
            v = new byte[i.readUnsignedShort()];
            if (v.length + 2 > arquivo.length()) return null;
            html = new byte[(int) arquivo.length() - 2 - v.length];
            i.readFully(v); i.readFully(html);
        }
        Pacote p = confere(v);
        if (p == null || p.numero <= casca || !p.sha.equals(hex(MessageDigest.getInstance("SHA-256").digest(html)))) return null;
        p.html = html;
        return p;
    }

    /** null se a assinatura não é nossa, o formato é outro ou o jogo pede um APK mais novo. */
    private Pacote confere(byte[] v) throws Exception {
        String[] linha = new String(v, StandardCharsets.UTF_8).split("\n");
        if (linha.length < 2) return null;
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initVerify(chave); s.update(linha[0].getBytes(StandardCharsets.UTF_8));
        if (!s.verify(bytes(linha[1].trim()))) return null;
        String[] c = linha[0].split(" ", 4);
        if (c.length < 4 || Integer.parseInt(c[1]) > casca) return null;
        Pacote p = new Pacote();
        p.numero = Integer.parseInt(c[0]); p.sha = c[2]; p.nome = c[3];
        return p;
    }

    private static byte[] baixa(String url, int limite) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(8000); c.setReadTimeout(15000); c.setUseCaches(false);
        try {
            if (c.getResponseCode() != 200) throw new IOException("" + c.getResponseCode());
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            try (InputStream i = c.getInputStream()) {
                byte[] b = new byte[16384];
                for (int n; (n = i.read(b)) > 0; ) { if (o.size() + n > limite) throw new IOException("grande demais"); o.write(b, 0, n); }
            }
            return o.toByteArray();
        } finally { c.disconnect(); }
    }

    private Properties le() throws IOException {
        Properties p = new Properties();
        if (estado.exists()) try (InputStream i = new FileInputStream(estado)) { p.load(i); }
        return p;
    }
    private void grava(Properties p) throws IOException { try (FileOutputStream o = new FileOutputStream(estado)) { p.store(o, null); } }
    private static int num(Properties p, String k) { try { return Integer.parseInt(p.getProperty(k, "0")); } catch (NumberFormatException e) { return 0; } }
    private static String hex(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(Character.forDigit(x >> 4 & 15, 16)).append(Character.forDigit(x & 15, 16)); return s.toString(); }
    private static byte[] bytes(String h) { byte[] b = new byte[h.length() / 2]; for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(h.substring(2 * i, 2 * i + 2), 16); return b; }
    private static class Pacote { int numero; String sha, nome; byte[] html; }
}
