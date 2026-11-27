from __future__ import annotations


def build_mobile_master_command(input_mp4: str, output_mp4: str) -> str:
    """
    FFmpeg post-processing command executed on cloud runners (GitHub Actions / Colab)
    for social media compliance: H.264 yuv420p, faststart, -14 LUFS loudness.
    """
    return (
        f'ffmpeg -y -i "{input_mp4}" '
        f'-c:v libx264 -preset fast -crf 20 -pix_fmt yuv420p -movflags +faststart '
        f'-af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k "{output_mp4}"'
    )
