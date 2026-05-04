<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include "koneksi.php";

// Ambil raw data dari request body (untuk JSON yang dikirim via fetch JS)
$data = json_decode(file_get_contents("php://input"));

if (isset($data->nama_barang) && isset($data->harga)) {
    $nama_barang = mysqli_real_escape_string($koneksi, $data->nama_barang);
    $harga = mysqli_real_escape_string($koneksi, $data->harga);
    
    $query = "INSERT INTO barang (nama_barang, harga) VALUES ('$nama_barang', '$harga')";
    
    if (mysqli_query($koneksi, $query)) {
        echo json_encode([
            "status" => "success",
            "pesan" => "Data barang berhasil disimpan!"
        ]);
    } else {
        echo json_encode([
            "status" => "error",
            "pesan" => "Gagal menyimpan ke database"
        ]);
    }
} else {
    // Fallback jika menggunakan FormData biasa (application/x-www-form-urlencoded)
    if (isset($_POST['nama_barang']) && isset($_POST['harga'])) {
        $nama_barang = mysqli_real_escape_string($koneksi, $_POST['nama_barang']);
        $harga = mysqli_real_escape_string($koneksi, $_POST['harga']);
        
        $query = "INSERT INTO barang (nama_barang, harga) VALUES ('$nama_barang', '$harga')";
        
        if (mysqli_query($koneksi, $query)) {
            echo json_encode([
                "status" => "success",
                "pesan" => "Data barang berhasil disimpan!"
            ]);
        } else {
            echo json_encode([
                "status" => "error",
                "pesan" => "Gagal menyimpan ke database"
            ]);
        }
    } else {
        echo json_encode([
            "status" => "error",
            "pesan" => "Data tidak lengkap!"
        ]);
    }
}
?>
