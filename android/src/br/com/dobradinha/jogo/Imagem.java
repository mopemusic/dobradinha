package br.com.dobradinha.jogo;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Entrega só a imagem do QR Code, e só ao app que a pessoa escolheu para compartilhar. */
public class Imagem extends ContentProvider {
    static final Uri URI = Uri.parse("content://br.com.dobradinha.jogo.imagem/fase.png");
    @Override public boolean onCreate() { return true; }
    private File file() { return new File(getContext().getCacheDir(), "fase.png"); }
    @Override public String getType(Uri uri) { return "image/png"; }
    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!URI.equals(uri) || !"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(), ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri uri, String[] columns, String where, String[] args, String order) {
        if (columns == null) columns = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(columns, 1);
        MatrixCursor.RowBuilder row = c.newRow();
        for (String k : columns) row.add(OpenableColumns.DISPLAY_NAME.equals(k) ? "fase.png" : OpenableColumns.SIZE.equals(k) ? (Object) file().length() : null);
        return c;
    }
    @Override public Uri insert(Uri uri, ContentValues v) { return null; }
    @Override public int update(Uri uri, ContentValues v, String where, String[] args) { return 0; }
    @Override public int delete(Uri uri, String where, String[] args) { return 0; }
}
