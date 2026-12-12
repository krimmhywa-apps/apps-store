set -e
cd ~/old
export JAVA_HOME=$HOME/jdk17
export PATH=$JAVA_HOME/bin:$PATH
B=$HOME/sdk/android-14
J=$HOME/sdk/android-34-ext12/android.jar
rm -rf out; mkdir -p out/gen out/cls
$B/aapt2 compile --dir res -o out/res.zip
$B/aapt2 link -o out/base.apk -I $J --manifest AndroidManifest.xml -A assets --java out/gen --min-sdk-version 24 --target-sdk-version 33 --version-code 252 --version-name 2.5.2 out/res.zip
javac -encoding UTF-8 --release 8 -nowarn -cp $J -d out/cls $(find src out/gen -name '*.java') 2>&1 | grep -v "^Note" || true
$B/d8 --lib $J --min-api 24 --output out $(find out/cls -name '*.class')
cd out && cp base.apk app.apk && zip -q -j app.apk classes.dex && cd ..
$B/zipalign -f -p 4 out/app.apk out/al.apk
$B/apksigner sign --ks $HOME/app/keystore/omartopia-release.jks --ks-pass file:$HOME/app/keystore/pass.txt --key-pass file:$HOME/app/keystore/pass.txt --ks-key-alias omartopia --out abuomar-2.5.2-oldlook.apk out/al.apk
$B/apksigner verify --print-certs abuomar-2.5.2-oldlook.apk | head -3
ls -l abuomar-2.5.2-oldlook.apk
