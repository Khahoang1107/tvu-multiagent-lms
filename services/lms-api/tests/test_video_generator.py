from backend.video_generator import VIDEO_DIR, VIDEO_JOBS, create_video_job, generate_video


def test_generate_grounded_mp4_from_rag_document():
    job = create_video_job("80cea28c", max_scenes=3)
    generate_video(job["job_id"], "80cea28c", max_scenes=3)

    completed = VIDEO_JOBS[job["job_id"]]
    assert completed["status"] == "completed"
    assert completed["result"]["doc_id"] == "80cea28c"
    assert len(completed["result"]["scenes"]) == 3
    output = VIDEO_DIR / f"{job['job_id']}.mp4"
    assert output.exists()
    assert output.stat().st_size > 10_000
